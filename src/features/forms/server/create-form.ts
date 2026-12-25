import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { CreateFormInput } from "../schemas/create-form-schema";

export interface CreatedFormDTO {
  id: string;
  title: string;
  status: string;
  createdAt: Date;
}

export interface CreateBlankFormResult {
  form: CreatedFormDTO;
  deduplicated: boolean;
}

import {
  BuilderFormDefinition,
  BuilderQuestion,
  BuilderQuestionType,
  formSettingsSchema,
} from "@/features/builder/schemas/builder-definition-schema";
import { findThemePreset } from "@/features/forms/themes/catalog";

export async function createBlankForm(
  userId: string,
  input?: CreateFormInput
): Promise<CreateBlankFormResult> {
  const clientRequestId = input?.clientRequestId || undefined;

  // Idempotency fast path: return the existing form for this user + clientRequestId
  if (clientRequestId) {
    const existing = await prisma.form.findFirst({
      where: {
        ownerId: userId,
        clientRequestId,
      },
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
      },
    });
    if (existing) {
      return { form: existing, deduplicated: true };
    }
  }

  // Read creator's default preferences with minimal projection
  const userSettings = await prisma.userSettings.findUnique({
    where: { userId },
    select: { defaultThemeId: true, defaultQuestionType: true },
  });

  // Resolve requested themeKey safely against FORMLY_THEME_CATALOG (falls back to soft-lavender for unknown keys)
  const resolvedTheme = input?.themeKey
    ? findThemePreset(input.themeKey).id
    : findThemePreset(userSettings?.defaultThemeId || "soft-lavender").id;
  const defaultQuestionType = (userSettings?.defaultQuestionType || "SHORT_TEXT") as BuilderQuestionType;

  const initialQuestion: BuilderQuestion = {
    id: `q-${Date.now()}`,
    type: defaultQuestionType,
    label: "Untitled question",
    description: null,
    required: false,
    settings: {
      placeholder: defaultQuestionType === "SHORT_TEXT" ? "Short answer text" : undefined,
    },
    options: ["MULTIPLE_CHOICE", "CHECKBOX", "DROPDOWN"].includes(defaultQuestionType)
      ? [
          { id: `opt-${Date.now()}-1`, label: "Option 1", value: "option_1" },
          { id: `opt-${Date.now()}-2`, label: "Option 2", value: "option_2" },
        ]
      : undefined,
  };

  const initialDefinition: BuilderFormDefinition = {
    schemaVersion: 1,
    title: input?.title || "Untitled form",
    description: input?.description || null,
    themeKey: resolvedTheme,
    settings: formSettingsSchema.parse({}),
    questions: [initialQuestion],
  };

  try {
    const form = await prisma.form.create({
      data: {
        ownerId: userId,
        title: input?.title || "Untitled form",
        description: input?.description || null,
        status: "DRAFT",
        themeKey: resolvedTheme,
        clientRequestId,
        definition: initialDefinition as any,
      },
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
      },
    });

    return { form, deduplicated: false };
  } catch (err) {
    // Handle concurrent duplicate request racing past the initial lookup
    if (
      clientRequestId &&
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      const existing = await prisma.form.findFirst({
        where: {
          ownerId: userId,
          clientRequestId,
        },
        select: {
          id: true,
          title: true,
          status: true,
          createdAt: true,
        },
      });
      if (existing) {
        return { form: existing, deduplicated: true };
      }
    }
    throw err;
  }
}
