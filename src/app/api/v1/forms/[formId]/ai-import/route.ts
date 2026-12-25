import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth-dal";
import { aiImportRequestSchema } from "@/features/builder/schemas/ai-import-schema";
import {
  extractQuestionsFromText,
  extractQuestionsFromFile,
} from "@/features/builder/server/ai-form-extractor";

interface RouteParams {
  params: Promise<{
    formId: string;
  }>;
}

const SUPPORTED_EXTENSIONS = [".docx", ".pdf", ".txt", ".formly", ".tex", ".json", ".md"];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const sessionData = await getCurrentSession();
    if (!sessionData?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { formId } = await params;
    if (!formId) {
      return NextResponse.json({ error: "Form ID is required" }, { status: 400 });
    }

    const contentType = req.headers.get("content-type") || "";

    // 1. Multipart Form Data (File Upload)
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");

      if (!file || typeof file === "string") {
        return NextResponse.json(
          { error: "No file provided in the upload request." },
          { status: 400 }
        );
      }

      const fileObj = file as File;
      const lowerName = fileObj.name.toLowerCase();
      const hasValidExt = SUPPORTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

      if (!hasValidExt) {
        return NextResponse.json(
          {
            error:
              "Unsupported file format. Please upload a .docx, .pdf, .txt, or .formly file.",
          },
          { status: 400 }
        );
      }

      if (fileObj.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          { error: "File exceeds 10MB limit. Please upload a smaller document." },
          { status: 400 }
        );
      }

      const arrayBuf = await fileObj.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);

      const result = await extractQuestionsFromFile(buffer, fileObj.name);

      if (!result.questions || result.questions.length === 0) {
        return NextResponse.json(
          {
            error:
              "No questions could be extracted from the uploaded file. Please make sure the document contains readable text or question items.",
          },
          { status: 422 }
        );
      }

      return NextResponse.json(
        {
          success: true,
          questions: result.questions,
          detectedCount: result.detectedCount,
          suggestedTitle: result.suggestedTitle,
          suggestedDescription: result.suggestedDescription,
          ...(result.themeKey ? { themeKey: result.themeKey } : {}),
          ...(result.themeOverrides ? { themeOverrides: result.themeOverrides } : {}),
          ...(result.settings ? { settings: result.settings } : {}),
        },
        { status: 200 }
      );
    }

    // 2. JSON Body (Direct Text)
    let bodyData: unknown = {};
    try {
      const text = await req.text();
      if (text && text.trim().length > 0) {
        bodyData = JSON.parse(text);
      }
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload" },
        { status: 400 }
      );
    }

    const parseResult = aiImportRequestSchema.safeParse(bodyData);
    if (!parseResult.success) {
      const firstError = parseResult.error.errors[0]?.message || "Invalid input";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const { text } = parseResult.data;

    const result = await extractQuestionsFromText(text);

    if (!result.questions || result.questions.length === 0) {
      return NextResponse.json(
        {
          error:
            "No questions could be extracted from the provided text. Please provide structured text, a list of questions, or try uploading a supported file.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        questions: result.questions,
        detectedCount: result.detectedCount,
        suggestedTitle: result.suggestedTitle,
        suggestedDescription: result.suggestedDescription,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("AI import extraction error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "Failed to process source material. Please check your file and try again." },
      { status: 500 }
    );
  }
}
