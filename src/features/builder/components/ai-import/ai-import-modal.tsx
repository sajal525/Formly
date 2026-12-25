"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  X,
  UploadCloud,
  FileText,
  Download,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ChevronUp,
  ChevronDown,
  Trash2,
  Copy,
  Plus,
  ArrowLeft,
  AlertTriangle,
  Type,
  AlignLeft,
  List,
  CheckSquare,
  ChevronDownSquare,
  Star,
  Mail,
  Hash,
  Phone,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  AiDraftQuestion,
  normalizeDraftToBuilderQuestion,
} from "../../schemas/ai-import-schema";
import {
  BuilderQuestion,
  BuilderQuestionType,
  FormSettings,
} from "../../schemas/builder-definition-schema";
import { downloadFormlyMasterTemplate } from "../../schemas/formly-master-template";
import { ThemeOverrides } from "@/features/forms/themes/schema";
import { cn } from "@/lib/utils";

export interface AiImportMetadata {
  themeKey?: string;
  themeOverrides?: ThemeOverrides;
  settings?: FormSettings;
}

interface AiImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  formId: string;
  existingQuestionCount: number;
  onConfirmImport: (questions: BuilderQuestion[], metadata?: AiImportMetadata) => void;
}

type ModalStep = "upload" | "generating" | "review" | "error";

const SUPPORTED_EXTENSIONS = [".docx", ".pdf", ".txt", ".formly", ".tex", ".json", ".md"];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

const QUESTION_TYPES: {
  value: BuilderQuestionType;
  label: string;
  icon: React.ElementType;
}[] = [
  { value: "SHORT_TEXT", label: "Short answer", icon: Type },
  { value: "LONG_TEXT", label: "Paragraph", icon: AlignLeft },
  { value: "MULTIPLE_CHOICE", label: "Multiple choice", icon: List },
  { value: "CHECKBOX", label: "Checkboxes", icon: CheckSquare },
  { value: "DROPDOWN", label: "Dropdown", icon: ChevronDownSquare },
  { value: "RATING", label: "Rating", icon: Star },
  { value: "EMAIL", label: "Email", icon: Mail },
  { value: "NUMBER", label: "Number", icon: Hash },
  { value: "PHONE", label: "Phone", icon: Phone },
  { value: "DATE", label: "Date", icon: Calendar },
];

export function AiImportModal({
  isOpen,
  onClose,
  formId,
  existingQuestionCount,
  onConfirmImport,
}: AiImportModalProps) {
  const [step, setStep] = useState<ModalStep>("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [draftQuestions, setDraftQuestions] = useState<AiDraftQuestion[]>([]);
  const [importedMetadata, setImportedMetadata] = useState<AiImportMetadata | undefined>(undefined);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDiscardConfirmOpen, setIsDiscardConfirmOpen] = useState(false);
  const [generationTipIndex, setGenerationTipIndex] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const generationTips = [
    "Reading file contents and structure...",
    "Extracting question titles and descriptions...",
    "Detecting field types (text, email, rating, choices)...",
    "Formatting options and validating draft...",
  ];

  // Rotate progress tips during generating
  useEffect(() => {
    if (step !== "generating") return;
    const interval = setInterval(() => {
      setGenerationTipIndex((prev) => (prev + 1) % generationTips.length);
    }, 1800);
    return () => clearInterval(interval);
  }, [step, generationTips.length]);

  // Reset when dialog opens
  useEffect(() => {
    if (isOpen) {
      setStep("upload");
      setSelectedFile(null);
      setErrorMessage(null);
      setIsDiscardConfirmOpen(false);
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleAttemptClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, selectedFile, draftQuestions, step]);

  if (!isOpen) return null;

  const hasUnsavedWork =
    (step === "upload" && selectedFile !== null) ||
    (step === "review" && draftQuestions.length > 0);

  const handleAttemptClose = () => {
    if (step === "generating") return;
    if (hasUnsavedWork) {
      setIsDiscardConfirmOpen(true);
    } else {
      onClose();
    }
  };

  const handleConfirmDiscard = () => {
    setIsDiscardConfirmOpen(false);
    setSelectedFile(null);
    setDraftQuestions([]);
    setStep("upload");
    onClose();
  };

  const validateAndSetFile = (file: File) => {
    const lowerName = file.name.toLowerCase();
    const hasValidExt = SUPPORTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

    if (!hasValidExt) {
      setErrorMessage(
        `Unsupported file type "${file.name}". Please upload a .docx, .pdf, .txt, or .formly file.`
      );
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMessage("File exceeds the 10MB size limit. Please choose a smaller file.");
      setSelectedFile(null);
      return;
    }

    setErrorMessage(null);
    setSelectedFile(file);

    // Auto-generate immediately on file selection for seamless user experience
    startFileExtraction(file);
  };

  const startFileExtraction = async (file: File) => {
    setStep("generating");
    setErrorMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`/api/v1/forms/${formId}/ai-import`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to extract questions from file.");
      }

      if (!data.questions || data.questions.length === 0) {
        throw new Error("No questions could be extracted from this file.");
      }

      setDraftQuestions(data.questions);
      setImportedMetadata(
        data.themeKey || data.themeOverrides || data.settings
          ? {
              ...(data.themeKey ? { themeKey: data.themeKey } : {}),
              ...(data.themeOverrides ? { themeOverrides: data.themeOverrides } : {}),
              ...(data.settings ? { settings: data.settings } : {}),
            }
          : undefined
      );
      setStep("review");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An unexpected error occurred.";
      setErrorMessage(msg);
      setStep("error");
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Download Formly master template (single source of truth)
  const handleDownloadTemplate = () => {
    downloadFormlyMasterTemplate();
  };

  // Review handlers
  const handleUpdateQuestion = (
    index: number,
    updates: Partial<AiDraftQuestion>
  ) => {
    setDraftQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== index) return q;
        const updated = { ...q, ...updates };
        if (
          ["MULTIPLE_CHOICE", "CHECKBOX", "DROPDOWN"].includes(updated.type) &&
          (!updated.options || updated.options.length === 0)
        ) {
          updated.options = [
            { id: `opt-${Date.now()}-1`, label: "Option 1", value: "option_1" },
            { id: `opt-${Date.now()}-2`, label: "Option 2", value: "option_2" },
          ];
          updated.needsAttention = false;
        }
        return updated;
      })
    );
  };

  const handleMoveQuestion = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= draftQuestions.length) return;
    setDraftQuestions((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const handleDeleteQuestion = (index: number) => {
    setDraftQuestions((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleDuplicateQuestion = (index: number) => {
    const target = draftQuestions[index];
    if (!target) return;
    const duplicated: AiDraftQuestion = {
      ...target,
      id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: `${target.label} (Copy)`,
      options: target.options?.map((opt, i) => ({
        ...opt,
        id: `opt-${Date.now()}-${i}`,
      })),
    };
    setDraftQuestions((prev) => [
      ...prev.slice(0, index + 1),
      duplicated,
      ...prev.slice(index + 1),
    ]);
  };

  const handleAddOptionToQuestion = (qIndex: number) => {
    setDraftQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIndex) return q;
        const currentOpts = q.options || [];
        const nextNum = currentOpts.length + 1;
        const newOpt = {
          id: `opt-${Date.now()}-${nextNum}`,
          label: `Option ${nextNum}`,
          value: `option_${nextNum}`,
        };
        return {
          ...q,
          options: [...currentOpts, newOpt],
          needsAttention: false,
        };
      })
    );
  };

  const handleUpdateOption = (
    qIndex: number,
    optId: string,
    newLabel: string
  ) => {
    setDraftQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIndex) return q;
        return {
          ...q,
          options: (q.options || []).map((opt) =>
            opt.id === optId
              ? {
                  ...opt,
                  label: newLabel,
                  value:
                    newLabel.toLowerCase().replace(/[^a-z0-9]+/g, "_") || opt.value,
                }
              : opt
          ),
        };
      })
    );
  };

  const handleRemoveOption = (qIndex: number, optId: string) => {
    setDraftQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIndex) return q;
        const filtered = (q.options || []).filter((opt) => opt.id !== optId);
        return {
          ...q,
          options: filtered,
          needsAttention:
            filtered.length < 2
              ? true
              : q.needsAttention && filtered.length >= 2
              ? false
              : q.needsAttention,
        };
      })
    );
  };

  const handleAddNewQuestion = () => {
    const newDraft: AiDraftQuestion = {
      id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: "New question",
      type: "SHORT_TEXT",
      description: null,
      required: false,
      settings: { placeholder: "Short answer text" },
    };
    setDraftQuestions((prev) => [...prev, newDraft]);
  };

  const handleCommitImport = () => {
    if (draftQuestions.length === 0) return;
    const normalized = draftQuestions.map((draft, idx) =>
      normalizeDraftToBuilderQuestion(draft, idx)
    );
    onConfirmImport(normalized, importedMetadata);
  };

  return (
    <>
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px] animate-in fade-in duration-150"
        onClick={handleAttemptClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-import-dialog-title"
      >
        {/* Centered Modal Card matching target screenshot */}
        <div
          className={cn(
            "w-full bg-white dark:bg-[#121417] rounded-3xl shadow-2xl border border-neutral-200/90 dark:border-[#27272A] relative flex flex-col overflow-hidden transition-all duration-200",
            step === "review" ? "max-w-3xl max-h-[90vh]" : "max-w-[540px] p-6 sm:p-7"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header Row */}
          <div
            className={cn(
              "flex items-center justify-between shrink-0",
              step === "review" ? "px-6 py-4 border-b border-[#E5E7EB] dark:border-[#27272A]" : "mb-2"
            )}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-violet-100/80 dark:bg-violet-950/60 border border-violet-200/60 dark:border-violet-800/40 flex items-center justify-center text-[#7C3AED] dark:text-[#A78BFA] shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="flex items-center gap-2.5">
                <h2
                  id="ai-import-dialog-title"
                  className="text-base sm:text-lg font-bold tracking-tight text-neutral-900 dark:text-neutral-100"
                >
                  Import with AI
                </h2>
                {step === "review" && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#563BFA]/10 text-[#563BFA] dark:text-[#a594fd] border border-[#563BFA]/20 font-medium">
                    {draftQuestions.length} draft question{draftQuestions.length === 1 ? "" : "s"}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAttemptClose}
              disabled={step === "generating"}
              className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-[#181B20] transition-colors cursor-pointer disabled:opacity-30"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Error Banner if any */}
          {errorMessage && step !== "generating" && (
            <div className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <div className="flex-1 min-w-0">{errorMessage}</div>
            </div>
          )}

          {/* STEP 1: UPLOAD TARGET VIEW (Matches Screenshot exactly) */}
          {step === "upload" && (
            <div className="space-y-6">
              {/* Main Upload Drop Zone with dashed lavender border */}
              <div
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={cn(
                  "mt-4 w-full rounded-2xl border-2 border-dashed transition-all cursor-pointer py-10 px-6 sm:py-12 sm:px-8 flex flex-col items-center justify-center text-center group relative select-none",
                  isDragging
                    ? "border-[#563BFA] bg-violet-100/50 dark:bg-violet-950/40 scale-[1.01]"
                    : "border-violet-300 dark:border-violet-700/70 bg-[#FAF8FF] dark:bg-[#181628]/40 hover:bg-[#F5F0FF] dark:hover:bg-[#1C1833]/70 hover:border-violet-400"
                )}
              >
                {/* Cloud Upload Icon in Soft Lavender Tile */}
                <div className="w-14 h-14 rounded-2xl bg-violet-100/70 dark:bg-violet-900/40 flex items-center justify-center mb-3.5 group-hover:scale-105 transition-transform text-[#7C3AED] dark:text-[#A78BFA]">
                  <UploadCloud className="w-7 h-7 stroke-[1.75]" />
                </div>

                <div className="text-sm font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
                  Drop your file here
                </div>
                <div className="text-xs text-neutral-400 dark:text-neutral-500 font-medium">
                  .docx, .pdf, .txt or .formly
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".docx,.pdf,.txt,.formly,.tex,.json,.md"
                  className="hidden"
                  onChange={handleFileInputChange}
                />
              </div>

              {/* Template Download Control Flanked by Thin Divider Lines */}
              <div className="flex items-center gap-3 w-full">
                <div className="flex-1 h-[1px] bg-violet-200/80 dark:bg-violet-900/50" />

                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  title="Download valid Formly starter template"
                  className="rounded-xl border border-violet-200 dark:border-violet-800/80 bg-white dark:bg-[#161822] hover:bg-violet-50/70 dark:hover:bg-violet-950/40 px-4 py-2 flex items-center gap-2.5 text-xs font-medium text-[#6D28D9] dark:text-[#C4B5FD] shadow-2xs hover:shadow-xs transition-all cursor-pointer shrink-0"
                >
                  <FileText className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA] shrink-0" />
                  <span>Download Formly format .formly file</span>
                  <Download className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA] shrink-0 ml-0.5" />
                </button>

                <div className="flex-1 h-[1px] bg-violet-200/80 dark:bg-violet-900/50" />
              </div>
            </div>
          )}

          {/* STEP 2: GENERATING PROGRESS VIEW */}
          {step === "generating" && (
            <div className="py-14 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-[#EDE9FE] dark:bg-[#563BFA]/20 border border-[#DDD2FF] dark:border-[#563BFA]/30 flex items-center justify-center text-[#563BFA] dark:text-[#C4B5FD] animate-pulse">
                  <Sparkles className="w-7 h-7" />
                </div>
                <Loader2 className="w-6 h-6 text-[#563BFA] absolute -top-1 -right-1 animate-spin" />
              </div>

              <div className="space-y-1.5 max-w-sm">
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Extracting Form Questions
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 min-h-6 transition-all duration-300">
                  {generationTips[generationTipIndex]}
                </p>
              </div>

              <div className="w-48 h-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                <div className="h-full bg-[#563BFA] rounded-full animate-[progress_1.5s_ease-in-out_infinite] w-2/3" />
              </div>
            </div>
          )}

          {/* STEP 3: REVIEW DRAFT VIEW */}
          {step === "review" && (
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Draft Summary Banner */}
              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    <strong>{draftQuestions.length}</strong> questions extracted. Review and customize them below before adding to form.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAddNewQuestion}
                  className="text-[11px] font-medium text-[#563BFA] dark:text-[#a594fd] hover:underline flex items-center gap-1 cursor-pointer shrink-0 ml-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add question</span>
                </button>
              </div>

              {/* Questions List */}
              <div className="space-y-3">
                {draftQuestions.map((q, idx) => {
                  const isChoice = [
                    "MULTIPLE_CHOICE",
                    "CHECKBOX",
                    "DROPDOWN",
                  ].includes(q.type);

                  return (
                    <div
                      key={q.id || idx}
                      className={cn(
                        "p-4 rounded-xl border bg-white dark:bg-[#15181E] space-y-3 transition-all",
                        q.needsAttention
                          ? "border-amber-300 dark:border-amber-700/60 ring-1 ring-amber-300/30"
                          : "border-[#E5E7EB] dark:border-[#27272A]"
                      )}
                    >
                      {/* Card Header: Q# + Type Selector + Required + Actions */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-neutral-100 dark:bg-[#20242C] text-neutral-600 dark:text-neutral-300 border border-[#E5E7EB] dark:border-[#2E333B]">
                            Q{idx + 1}
                          </span>

                          <select
                            value={q.type}
                            onChange={(e) =>
                              handleUpdateQuestion(idx, {
                                type: e.target.value as BuilderQuestionType,
                              })
                            }
                            className="text-xs font-mono h-7 px-2 rounded-lg border border-[#E5E7EB] dark:border-[#2E333B] bg-neutral-50 dark:bg-[#1E222A] text-neutral-800 dark:text-neutral-200 cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-[#563BFA]"
                          >
                            {QUESTION_TYPES.map((t) => (
                              <option key={t.value} value={t.value}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400 cursor-pointer select-none">
                            <span>Required</span>
                            <Switch
                              checked={q.required}
                              onCheckedChange={(val) =>
                                handleUpdateQuestion(idx, { required: val })
                              }
                            />
                          </label>

                          <button
                            type="button"
                            onClick={() => handleMoveQuestion(idx, idx - 1)}
                            disabled={idx === 0}
                            className="p-1 rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 disabled:opacity-30 transition-colors"
                            title="Move up"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleMoveQuestion(idx, idx + 1)}
                            disabled={idx === draftQuestions.length - 1}
                            className="p-1 rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 disabled:opacity-30 transition-colors"
                            title="Move down"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDuplicateQuestion(idx)}
                            className="p-1 rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors"
                            title="Duplicate question"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteQuestion(idx)}
                            className="p-1 rounded text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                            title="Delete question"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {q.needsAttention && (
                        <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 text-[11px] text-amber-800 dark:text-amber-300 flex items-center gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                          <span>
                            {q.attentionReason ||
                              "Please review question options before importing."}
                          </span>
                        </div>
                      )}

                      {/* Title input */}
                      <div>
                        <input
                          type="text"
                          value={q.label}
                          onChange={(e) =>
                            handleUpdateQuestion(idx, { label: e.target.value })
                          }
                          placeholder="Question title"
                          className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2E333B] bg-white dark:bg-[#101216] text-neutral-900 dark:text-neutral-100 focus:outline-hidden focus:ring-1 focus:ring-[#563BFA]"
                        />
                      </div>

                      {/* Optional description input */}
                      <div>
                        <input
                          type="text"
                          value={q.description || ""}
                          onChange={(e) =>
                            handleUpdateQuestion(idx, {
                              description: e.target.value || null,
                            })
                          }
                          placeholder="Add description or instructions (optional)"
                          className="w-full text-[11px] px-2.5 py-1 rounded-lg border border-transparent hover:border-[#E5E7EB] dark:hover:border-[#2E333B] focus:border-[#E5E7EB] dark:focus:border-[#2E333B] bg-transparent text-neutral-500 dark:text-neutral-400 placeholder:text-neutral-400 focus:outline-hidden focus:ring-1 focus:ring-[#563BFA]"
                        />
                      </div>

                      {/* Choices Editor */}
                      {isChoice && (
                        <div className="space-y-1.5 pt-1">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
                            Options:
                          </span>
                          <div className="space-y-1.5">
                            {(q.options || []).map((opt) => (
                              <div
                                key={opt.id}
                                className="flex items-center gap-1.5"
                              >
                                <div className="w-3 h-3 rounded-full border border-neutral-300 dark:border-neutral-600 shrink-0" />
                                <input
                                  type="text"
                                  value={opt.label}
                                  onChange={(e) =>
                                    handleUpdateOption(
                                      idx,
                                      opt.id,
                                      e.target.value
                                    )
                                  }
                                  className="flex-1 text-xs px-2 py-1 rounded border border-[#E5E7EB] dark:border-[#2E333B] bg-neutral-50 dark:bg-[#101216] text-neutral-800 dark:text-neutral-200 focus:outline-hidden focus:ring-1 focus:ring-[#563BFA]"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveOption(idx, opt.id)
                                  }
                                  disabled={(q.options || []).length <= 1}
                                  className="p-1 text-neutral-400 hover:text-rose-500 disabled:opacity-20 transition-colors"
                                  title="Remove option"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => handleAddOptionToQuestion(idx)}
                              className="text-[11px] font-medium text-[#563BFA] dark:text-[#a594fd] hover:underline flex items-center gap-1 pt-0.5 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Add option</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Rating scale */}
                      {q.type === "RATING" && (
                        <div className="flex items-center gap-3 pt-1 text-xs text-neutral-600 dark:text-neutral-400">
                          <span>Rating scale:</span>
                          <div className="flex items-center gap-1.5">
                            {[5, 10].map((scale) => (
                              <button
                                key={scale}
                                type="button"
                                onClick={() =>
                                  handleUpdateQuestion(idx, {
                                    settings: {
                                      ...q.settings,
                                      minRating: 1,
                                      maxRating: scale,
                                    },
                                  })
                                }
                                className={cn(
                                  "px-2 py-0.5 text-xs rounded border transition-colors cursor-pointer",
                                  (q.settings?.maxRating || 5) === scale
                                    ? "bg-[#563BFA] text-white border-[#563BFA]"
                                    : "bg-neutral-50 dark:bg-[#1E222A] text-neutral-600 dark:text-neutral-400 border-[#E5E7EB] dark:border-[#2E333B]"
                                )}
                              >
                                1 to {scale}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Destination notice */}
              <div className="p-3 rounded-xl bg-violet-50/60 dark:bg-violet-950/20 border border-violet-100 dark:border-violet-900/30 text-xs text-violet-800 dark:text-violet-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
                <span>
                  Confirming will append <strong>{draftQuestions.length}</strong> questions after your existing {existingQuestionCount} question{existingQuestionCount === 1 ? "" : "s"}.
                </span>
              </div>
            </div>
          )}

          {/* STEP 4: ERROR VIEW */}
          {step === "error" && (
            <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 flex items-center justify-center text-rose-600 dark:text-rose-400">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-md">
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Could not extract questions
                </h3>
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  {errorMessage || "Failed to parse document. Please check the file and try again."}
                </p>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSelectedFile(null);
                    setErrorMessage(null);
                    setStep("upload");
                  }}
                  className="text-xs rounded-xl h-8 px-3"
                >
                  <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
                  Select another file
                </Button>
                {selectedFile && (
                  <Button
                    type="button"
                    onClick={() => startFileExtraction(selectedFile)}
                    className="text-xs rounded-xl h-8 px-3 bg-[#563BFA] hover:bg-[#4830d9] text-white"
                  >
                    Retry extraction
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Footer for Review state */}
          {step === "review" && (
            <div className="px-6 py-3 border-t border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between shrink-0 bg-neutral-50/60 dark:bg-[#121417]">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("upload")}
                className="text-xs rounded-xl h-8 px-3 gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Upload another file</span>
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleAttemptClose}
                  className="text-xs rounded-xl h-8 px-3"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleCommitImport}
                  disabled={draftQuestions.length === 0}
                  className="text-xs rounded-xl h-8 px-4 bg-[#563BFA] hover:bg-[#4830d9] text-white gap-1.5 font-medium shadow-none cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    Import {draftQuestions.length} Question{draftQuestions.length === 1 ? "" : "s"}
                  </span>
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Discard Confirmation Modal */}
      {isDiscardConfirmOpen && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-100"
          onClick={() => setIsDiscardConfirmOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white dark:bg-[#121417] rounded-xl p-5 shadow-2xl border border-[#E5E7EB] dark:border-[#27272A] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Discard imported draft?
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                  Your selected file and any unimported draft questions will be discarded. Your current form will remain unchanged.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsDiscardConfirmOpen(false)}
                className="text-xs rounded-lg h-7 px-3"
              >
                Keep editing
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={handleConfirmDiscard}
                className="text-xs rounded-lg h-7 px-3 bg-rose-600 hover:bg-rose-700 text-white"
              >
                Discard
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
