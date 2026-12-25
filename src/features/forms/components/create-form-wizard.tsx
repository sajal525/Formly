"use client";

import React, { useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Palette,
  FileText,
  Sparkles,
  AlertCircle,
  UploadCloud,
  Download,
  X,
} from "lucide-react";
import {
  FORMLY_THEME_CATALOG,
  FormlyThemePreset,
  findThemePreset,
} from "@/features/forms/themes/catalog";
import { themeOverridesSchema } from "@/features/forms/themes/schema";
import {
  formSettingsSchema,
  builderContentBlockSchema,
} from "@/features/builder/schemas/builder-definition-schema";
import {
  normalizeDraftToBuilderQuestion,
  AiDraftQuestion,
} from "@/features/builder/schemas/ai-import-schema";
import { downloadFormlyMasterTemplate } from "@/features/builder/schemas/formly-master-template";
import { ThemedCoverThumbnail } from "@/features/forms/components/themed-cover-thumbnail";
import { cn } from "@/lib/utils";

const SUPPORTED_IMPORT_EXTENSIONS = [".formly", ".json", ".docx", ".pdf", ".txt", ".md", ".tex"];
const MAX_IMPORT_FILE_BYTES = 10 * 1024 * 1024; // 10MB

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

type WizardStep = "theme" | "details" | "review";
type ThemeFilter = "All" | "Light" | "Dark" | "Playful" | "Formal";

const FILTER_CHIPS: ThemeFilter[] = ["All", "Light", "Dark", "Playful", "Formal"];

const STEPS: { id: WizardStep; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "theme", label: "Choose theme", icon: Palette },
  { id: "details", label: "Name it", icon: FileText },
  { id: "review", label: "Create", icon: Sparkles },
];

function matchesFilter(preset: FormlyThemePreset, filter: ThemeFilter): boolean {
  if (filter === "All") return true;
  if (filter === "Dark") return Boolean(preset.isDark);
  if (filter === "Light") return !preset.isDark;
  if (filter === "Playful") {
    return preset.category === "Fun" || preset.id === "gen-z" || preset.id === "cartoon";
  }
  if (filter === "Formal") {
    return (
      preset.category === "Professional" ||
      preset.category === "Minimal" ||
      preset.id === "atelier-couture-dark"
    );
  }
  return true;
}

interface CreateFormWizardProps {
  initialStep?: WizardStep;
}

export function CreateFormWizard({ initialStep = "theme" }: CreateFormWizardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlStep = searchParams.get("step");
  const currentStep: WizardStep =
    urlStep === "theme" || urlStep === "details" || urlStep === "review"
      ? urlStep
      : initialStep;

  // Draft choices stay in React state only — no DB row or localStorage write until Step 3
  const [selectedThemeId, setSelectedThemeId] = useState<string>("soft-lavender");
  const [filter, setFilter] = useState<ThemeFilter>("All");
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [titleError, setTitleError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStage, setSubmitStage] = useState<"creating" | "importing" | "saving" | null>(null);

  // Step 3 starting point state (blank vs. Import with AI)
  const [startingPoint, setStartingPoint] = useState<"blank" | "import">("import");
  const [importFile, setImportFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [createdFormId, setCreatedFormId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Synchronous ref guard prevents double-click creating duplicate rows
  const pendingRef = useRef(false);
  // Idempotency key reused across retries/double-clicks for the same create attempt
  const clientRequestIdRef = useRef<string | null>(null);

  const selectedTheme = useMemo(
    () => findThemePreset(selectedThemeId),
    [selectedThemeId]
  );

  const filteredThemes = useMemo(
    () => FORMLY_THEME_CATALOG.filter((t) => matchesFilter(t, filter)),
    [filter]
  );

  function goToStep(step: WizardStep) {
    setSubmitError(null);
    if (step !== "review") {
      clientRequestIdRef.current = null;
    } else if (!clientRequestIdRef.current) {
      clientRequestIdRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }
    router.push(`/forms/new?step=${step}`, { scroll: false });
  }

  function handleDetailsNext(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setTitleError("Please enter a title for your form.");
      return;
    }
    if (trimmed.length > 120) {
      setTitleError("Title cannot exceed 120 characters.");
      return;
    }
    setTitleError(null);
    goToStep("review");
  }

  function validateAndSelectFile(file: File) {
    const lowerName = file.name.toLowerCase();
    const validExt = SUPPORTED_IMPORT_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!validExt) {
      setFileError(
        `Unsupported file "${file.name}". Allowed: .formly, .json, .docx, .pdf, .txt, .md, .tex`
      );
      return;
    }
    if (file.size > MAX_IMPORT_FILE_BYTES) {
      setFileError("File exceeds the 10 MB size limit.");
      return;
    }
    setFileError(null);
    setSubmitError(null);
    setImportFile(file);
    setStartingPoint("import");
  }

  async function ensureFormDraftCreated(trimmedTitle: string): Promise<string> {
    if (createdFormId) return createdFormId;

    if (!clientRequestIdRef.current) {
      clientRequestIdRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }

    const res = await fetch("/api/v1/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: trimmedTitle,
        description: description.trim() || undefined,
        themeKey: selectedTheme.id,
        clientRequestId: clientRequestIdRef.current,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.form?.id) {
      throw new Error(data.error || "Failed to create form. Please try again.");
    }

    setCreatedFormId(data.form.id);
    return data.form.id as string;
  }

  async function handleCreateBlank() {
    if (pendingRef.current || isSubmitting) return;

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError("Please enter a title for your form.");
      goToStep("details");
      return;
    }

    pendingRef.current = true;
    setIsSubmitting(true);
    setSubmitStage("creating");
    setSubmitError(null);

    try {
      const formId = await ensureFormDraftCreated(trimmedTitle);
      router.push(`/forms/${formId}/edit`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong while creating your form.";
      setSubmitError(msg);
      pendingRef.current = false;
      setIsSubmitting(false);
      setSubmitStage(null);
    }
  }

  async function handleCreate() {
    if (pendingRef.current || isSubmitting) return;

    // No file selected (or user chose blank) -> standard blank create
    if (startingPoint === "blank" || !importFile) {
      await handleCreateBlank();
      return;
    }

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError("Please enter a title for your form.");
      goToStep("details");
      return;
    }

    pendingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Step A: Create (or reuse) the blank draft form
      setSubmitStage("creating");
      const formId = await ensureFormDraftCreated(trimmedTitle);

      // Step B: Upload file to existing AI importer endpoint
      setSubmitStage("importing");
      const formData = new FormData();
      formData.append("file", importFile);

      const importRes = await fetch(`/api/v1/forms/${formId}/ai-import`, {
        method: "POST",
        body: formData,
      });
      const importData = await importRes.json();

      if (!importRes.ok || !importData.success) {
        throw new Error(
          importData.error ||
            "Could not extract questions from the selected file."
        );
      }

      const rawDrafts: AiDraftQuestion[] = Array.isArray(importData.questions)
        ? importData.questions
        : [];

      if (rawDrafts.length === 0) {
        throw new Error(
          "No questions were found in this file. Try another file or continue to the blank editor."
        );
      }

      const normalizedQuestions = rawDrafts.map((q, idx) =>
        normalizeDraftToBuilderQuestion(q, idx)
      );

      // Step C: Apply imported themeKey / themeOverrides / settings returned by the API
      const nextThemeKey =
        typeof importData.themeKey === "string" && importData.themeKey.trim()
          ? findThemePreset(importData.themeKey).id
          : selectedTheme.id;
      const parsedOv = importData.themeOverrides
        ? themeOverridesSchema.safeParse(importData.themeOverrides)
        : null;
      const nextThemeOverrides = parsedOv?.success ? parsedOv.data : undefined;
      const parsedSt = importData.settings
        ? formSettingsSchema.safeParse(importData.settings)
        : null;
      const hasImportedAnswerKey = normalizedQuestions.some((q) => Boolean(q.answerKey));
      const baseSettings = parsedSt?.success ? parsedSt.data : formSettingsSchema.parse({});
      const nextSettings = hasImportedAnswerKey
        ? { ...baseSettings, quizMode: true }
        : baseSettings;

      setSubmitStage("saving");
      const blocks = normalizedQuestions.map((question) =>
        builderContentBlockSchema.parse({
          id: question.id,
          kind: "question",
          question,
        })
      );

      const patchRes = await fetch(`/api/v1/forms/${formId}/draft`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedRevision: 0,
          definition: {
            schemaVersion: 1,
            title: trimmedTitle,
            description: description.trim() || importData.suggestedDescription || null,
            themeKey: nextThemeKey,
            ...(nextThemeOverrides ? { themeOverrides: nextThemeOverrides } : {}),
            settings: nextSettings,
            blocks,
            questions: normalizedQuestions,
          },
        }),
      });

      if (!patchRes.ok) {
        const patchData = await patchRes.json().catch(() => ({}));
        throw new Error(
          patchData.error || "Imported questions could not be saved to the draft."
        );
      }

      // Step D: Navigate directly to editor with imported questions loaded
      router.push(`/forms/${formId}/edit`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong while importing your file.";
      setSubmitError(msg);
      pendingRef.current = false;
      setIsSubmitting(false);
      setSubmitStage(null);
    }
  }

  function handleCancel() {
    if (isSubmitting) return;
    router.push("/my-forms");
  }

  const currentStepIndex = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6 pb-10">
      {/* Header & Stepper */}
      <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] dark:border-zinc-800 pb-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Create a new form
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Pick a look first. Nothing is saved until you click Create on the last step.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5] disabled:opacity-50"
          >
            Cancel
          </button>
        </div>

        {/* Step Indicator */}
        <nav aria-label="Create form steps" className="flex items-center gap-2 sm:gap-3 flex-wrap">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const isActive = step.id === currentStep;
            const isCompleted = index < currentStepIndex;
            const canClick = index <= currentStepIndex;

            return (
              <React.Fragment key={step.id}>
                <button
                  type="button"
                  disabled={!canClick || isSubmitting}
                  onClick={() => canClick && goToStep(step.id)}
                  aria-current={isActive ? "step" : undefined}
                  className={cn(
                    "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5]",
                    isActive
                      ? "bg-[#5B3DF5] text-white shadow-xs"
                      : isCompleted
                        ? "bg-[#5B3DF5]/10 text-[#5B3DF5] dark:bg-[#5B3DF5]/20 dark:text-[#A78BFA] hover:bg-[#5B3DF5]/15 cursor-pointer"
                        : "bg-zinc-100 dark:bg-zinc-900 text-zinc-400 dark:text-zinc-500 cursor-not-allowed"
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {index + 1}. {step.label}
                  </span>
                </button>
                {index < STEPS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="hidden sm:block w-6 h-px bg-zinc-200 dark:bg-zinc-800"
                  />
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* STEP 1: CHOOSE THEME */}
      {currentStep === "theme" && (
        <section aria-labelledby="step-theme-heading" className="flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2
                id="step-theme-heading"
                className="text-base font-bold text-zinc-900 dark:text-white"
              >
                Choose a theme
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Selected:{" "}
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {selectedTheme.name}
                </span>{" "}
                — you can change it later inside the editor.
              </p>
            </div>

            {/* Filter Chips */}
            <div
              role="group"
              aria-label="Filter themes"
              className="flex items-center gap-1.5 flex-wrap"
            >
              {FILTER_CHIPS.map((chip) => {
                const active = filter === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setFilter(chip)}
                    aria-pressed={active}
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5]",
                      active
                        ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white"
                        : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                    )}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme Grid */}
          <div
            role="radiogroup"
            aria-label="Form themes"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          >
            {filteredThemes.map((preset) => {
              const isSelected = preset.id === selectedTheme.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedThemeId(preset.id)}
                  className={cn(
                    "group text-left rounded-2xl border overflow-hidden bg-white dark:bg-zinc-900 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950",
                    isSelected
                      ? "border-[#5B3DF5] ring-2 ring-[#5B3DF5]/30 shadow-md"
                      : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-sm"
                  )}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-zinc-100 dark:border-zinc-800">
                    <ThemedCoverThumbnail themeKey={preset.id} />
                    {isSelected && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#5B3DF5] text-white text-[10px] font-bold shadow-sm">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        Selected
                      </span>
                    )}
                  </div>
                  <div className="p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                        {preset.name}
                      </span>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 shrink-0">
                        {preset.isDark ? "Dark" : "Light"}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-1">
                      {preset.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {filteredThemes.length === 0 && (
            <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 p-8 text-center text-sm text-zinc-500">
              No themes match this filter.{" "}
              <button
                type="button"
                onClick={() => setFilter("All")}
                className="font-semibold text-[#5B3DF5] hover:underline"
              >
                Show all themes
              </button>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)] dark:border-zinc-800">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => goToStep("details")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5B3DF5] hover:bg-[#4B2EE0] text-white text-xs font-bold shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5] focus-visible:ring-offset-2"
            >
              <span>Next: Name it</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 2: NAME IT */}
      {currentStep === "details" && (
        <section aria-labelledby="step-details-heading">
          <form onSubmit={handleDetailsNext} className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 space-y-5">
              <div>
                <h2
                  id="step-details-heading"
                  className="text-base font-bold text-zinc-900 dark:text-white"
                >
                  Name your blank form
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Starts from a blank draft with one starter question.
                </p>
              </div>

              <div>
                <label
                  htmlFor="new-form-title"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  Form title <span className="text-red-500">*</span>
                </label>
                <input
                  id="new-form-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (titleError) setTitleError(null);
                  }}
                  placeholder="e.g. Customer Feedback Survey"
                  maxLength={120}
                  autoFocus
                  aria-invalid={Boolean(titleError)}
                  aria-describedby={titleError ? "new-form-title-error" : "new-form-title-hint"}
                  className={cn(
                    "w-full h-11 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5] transition-colors",
                    titleError
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-zinc-200 dark:border-zinc-700"
                  )}
                />
                {titleError ? (
                  <p id="new-form-title-error" className="text-xs text-red-600 dark:text-red-400 mt-1.5">
                    {titleError}
                  </p>
                ) : (
                  <p id="new-form-title-hint" className="text-[11px] text-zinc-400 mt-1.5">
                    {title.length}/120 characters
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="new-form-description"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  Description{" "}
                  <span className="font-normal text-zinc-400">(optional)</span>
                </label>
                <textarea
                  id="new-form-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add short instructions or context for respondents..."
                  rows={3}
                  maxLength={500}
                  className="w-full p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5] resize-none"
                />
                <p className="text-[11px] text-zinc-400 mt-1">
                  {description.length}/500 characters
                </p>
              </div>
            </div>

            {/* Live mini preview */}
            <div className="lg:col-span-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden self-start">
              <div className="aspect-[16/10] w-full border-b border-zinc-100 dark:border-zinc-800">
                <ThemedCoverThumbnail themeKey={selectedTheme.id} />
              </div>
              <div className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Theme preview
                  </span>
                  <button
                    type="button"
                    onClick={() => goToStep("theme")}
                    className="text-xs font-semibold text-[#5B3DF5] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5] rounded"
                  >
                    Change
                  </button>
                </div>
                <p className="text-sm font-bold text-zinc-900 dark:text-white line-clamp-2">
                  {title.trim() || "Untitled form"}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                  {description.trim() || "No description yet."}
                </p>
                <p className="text-[11px] text-zinc-400 pt-1">
                  Style: {selectedTheme.name}
                </p>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="lg:col-span-5 flex items-center justify-between pt-4 border-t border-[var(--border-subtle)] dark:border-zinc-800">
              <button
                type="button"
                onClick={() => goToStep("theme")}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5B3DF5] hover:bg-[#4B2EE0] text-white text-xs font-bold shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5] focus-visible:ring-offset-2"
              >
                <span>Next: Review</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>
      )}

      {/* STEP 3: REVIEW & CREATE */}
      {currentStep === "review" && (
        <section aria-labelledby="step-review-heading" className="flex flex-col gap-5">
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden max-w-2xl">
            <div className="aspect-[16/7] w-full border-b border-zinc-100 dark:border-zinc-800">
              <ThemedCoverThumbnail themeKey={selectedTheme.id} />
            </div>
            <div className="p-5 sm:p-6 space-y-4">
              <div>
                <h2
                  id="step-review-heading"
                  className="text-base font-bold text-zinc-900 dark:text-white"
                >
                  Ready to create
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Choose a starting point. Import an existing document or template using AI, or skip to start from scratch.
                </p>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <div>
                  <dt className="font-semibold text-zinc-400 uppercase tracking-wider text-[10px]">
                    Title
                  </dt>
                  <dd className="text-sm font-bold text-zinc-900 dark:text-white mt-0.5 break-words">
                    {title.trim() || "Untitled form"}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-zinc-400 uppercase tracking-wider text-[10px]">
                    Theme
                  </dt>
                  <dd className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mt-0.5">
                    {selectedTheme.name} ({selectedTheme.isDark ? "Dark" : "Light"})
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-semibold text-zinc-400 uppercase tracking-wider text-[10px]">
                    Description
                  </dt>
                  <dd className="text-sm text-zinc-600 dark:text-zinc-300 mt-0.5 break-words">
                    {description.trim() || "No description"}
                  </dd>
                </div>
                <div className="sm:col-span-2 space-y-2.5">
                  <dt className="font-semibold text-zinc-400 uppercase tracking-wider text-[10px] flex items-center justify-between gap-2">
                    <span>Starting point</span>
                    <span className="normal-case tracking-normal font-medium text-zinc-500 dark:text-zinc-400">
                      {startingPoint === "import" && importFile
                        ? `Import with AI (${importFile.name})`
                        : "Blank form (Draft)"}
                    </span>
                  </dt>
                  <dd className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-0.5">
                    {/* Option 1: Start blank */}
                    <button
                      type="button"
                      onClick={() => {
                        setStartingPoint("blank");
                        setFileError(null);
                      }}
                      disabled={isSubmitting}
                      className={cn(
                        "text-left p-4 rounded-xl border transition-all flex flex-col gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5]",
                        startingPoint === "blank"
                          ? "border-[#5B3DF5] ring-2 ring-[#5B3DF5]/20 bg-[#5B3DF5]/[0.03]"
                          : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-white">
                          <FileText className="w-4 h-4 text-zinc-500" aria-hidden="true" />
                          Start blank (Skip AI)
                        </span>
                        <span
                          className={cn(
                            "w-4 h-4 rounded-full border flex items-center justify-center shrink-0",
                            startingPoint === "blank"
                              ? "border-[#5B3DF5] bg-[#5B3DF5] text-white"
                              : "border-zinc-300 dark:border-zinc-600"
                          )}
                        >
                          {startingPoint === "blank" && <Check className="w-2.5 h-2.5" />}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                        Create an empty form and build it question by question.
                      </p>
                    </button>

                    {/* Option 2: Import with AI */}
                    <div
                      onClick={() => {
                        if (!isSubmitting) setStartingPoint("import");
                      }}
                      className={cn(
                        "text-left p-4 rounded-xl border transition-all flex flex-col gap-2.5",
                        startingPoint === "import"
                          ? "border-[#5B3DF5] ring-2 ring-[#5B3DF5]/20 bg-[#5B3DF5]/[0.03]"
                          : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900 dark:text-white flex-wrap">
                          <Sparkles className="w-4 h-4 text-[#5B3DF5]" aria-hidden="true" />
                          <span>Import with AI</span>
                          <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#5B3DF5]/10 text-[#5B3DF5]">
                            Recommended
                          </span>
                        </span>
                        <span
                          className={cn(
                            "w-4 h-4 rounded-full border flex items-center justify-center shrink-0",
                            startingPoint === "import"
                              ? "border-[#5B3DF5] bg-[#5B3DF5] text-white"
                              : "border-zinc-300 dark:border-zinc-600"
                          )}
                        >
                          {startingPoint === "import" && <Check className="w-2.5 h-2.5" />}
                        </span>
                      </div>

                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                        Upload a Word doc, PDF, or .formly template to generate your form instantly.
                      </p>

                      {/* Hidden file input */}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".formly,.json,.docx,.pdf,.txt,.md,.tex"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) validateAndSelectFile(f);
                          e.target.value = "";
                        }}
                      />

                      {importFile ? (
                        <div className="rounded-lg border border-[#5B3DF5]/40 bg-white dark:bg-zinc-950 px-3 py-2 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                              {importFile.name}
                            </p>
                            <p className="text-[10px] text-zinc-400">
                              {formatFileSize(importFile.size)}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={(e) => {
                              e.stopPropagation();
                              setImportFile(null);
                              setFileError(null);
                            }}
                            aria-label="Remove selected file"
                            className="p-1 rounded-md text-zinc-400 hover:text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isSubmitting) fileInputRef.current?.click();
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setIsDraggingFile(true);
                          }}
                          onDragLeave={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setIsDraggingFile(false);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setIsDraggingFile(false);
                            const f = e.dataTransfer.files?.[0];
                            if (f) validateAndSelectFile(f);
                          }}
                          className={cn(
                            "rounded-lg border border-dashed p-3 text-center transition-colors cursor-pointer",
                            isDraggingFile
                              ? "border-[#5B3DF5] bg-[#5B3DF5]/10"
                              : "border-zinc-300 dark:border-zinc-700 bg-white/80 dark:bg-zinc-950/60 hover:border-[#5B3DF5]/60"
                          )}
                        >
                          <UploadCloud className="w-4 h-4 mx-auto text-[#5B3DF5] mb-1" aria-hidden="true" />
                          <p className="text-[11px] font-semibold text-zinc-800 dark:text-zinc-200">
                            Drag &amp; drop file or click to browse
                          </p>
                          <p className="text-[10px] text-zinc-400 mt-0.5">
                            .formly, .json, .docx, .pdf, .txt, .md, .tex (max 10 MB)
                          </p>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadFormlyMasterTemplate();
                        }}
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5B3DF5] hover:underline w-fit cursor-pointer"
                      >
                        <Download className="w-3 h-3" aria-hidden="true" />
                        <span>Download master template (.formly)</span>
                      </button>

                      {fileError && (
                        <p role="alert" className="text-[11px] text-red-600 dark:text-red-400">
                          {fileError}
                        </p>
                      )}
                    </div>
                  </dd>
                </div>
              </dl>

              {submitError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs text-red-700 dark:text-red-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                  {createdFormId && (
                    <button
                      type="button"
                      onClick={() => router.push(`/forms/${createdFormId}/edit`)}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-red-200 dark:border-red-800 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/60 transition-colors cursor-pointer"
                    >
                      Continue to blank editor
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between gap-3 flex-wrap pt-4 border-t border-[var(--border-subtle)] dark:border-zinc-800 max-w-2xl">
            <button
              type="button"
              onClick={() => goToStep("details")}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5] disabled:opacity-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleCreateBlank}
                disabled={isSubmitting}
                className="px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5] disabled:opacity-50 cursor-pointer"
              >
                Skip &amp; create blank
              </button>

              <button
                type="button"
                onClick={handleCreate}
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5B3DF5] hover:bg-[#4B2EE0] text-white text-xs font-bold shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5] focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>
                      {submitStage === "importing"
                        ? "Importing with AI..."
                        : submitStage === "saving"
                          ? "Saving draft..."
                          : "Creating draft..."}
                    </span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {startingPoint === "import" && importFile
                        ? "Create & import"
                        : "Create form"}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
