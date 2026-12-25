"use client";

import React, { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  Copy,
  Trash2,
  ChevronUp,
  ChevronDown,
  Plus,
  X,
  Star,
  Check,
  AlignLeft,
  Type,
  List,
  CheckSquare,
  ChevronDownSquare,
  Mail,
  Hash,
  Phone,
  Calendar,
  Heart,
  ThumbsUp,
  SlidersHorizontal,
  LayoutGrid,
  Grid3x3,
  ClipboardCheck,
  MessageSquare,
} from "lucide-react";
import { QuestionTypeSelector } from "./question-type-selector";
import {
  BuilderQuestion,
  BuilderQuestionType,
  QuestionOption,
} from "../schemas/builder-definition-schema";
import { getDefaultTextSelectProps } from "../utils/default-text-select";
import { cn } from "@/lib/utils";

interface QuestionCardProps {
  question: BuilderQuestion;
  index: number;
  totalQuestions: number;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (updated: Partial<BuilderQuestion>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onAddQuestionAfter?: () => void;
  isDarkTheme?: boolean;
  themeCardClass?: string;
  isQuizMode?: boolean;
}

export const QUESTION_TYPES: {
  value: BuilderQuestionType;
  label: string;
  icon: React.ElementType;
}[] = [
  { value: "SHORT_TEXT", label: "Short answer", icon: Type },
  { value: "LONG_TEXT", label: "Paragraph", icon: AlignLeft },
  { value: "MULTIPLE_CHOICE", label: "Multiple choice", icon: List },
  { value: "CHECKBOX", label: "Checkboxes", icon: CheckSquare },
  { value: "DROPDOWN", label: "Dropdown", icon: ChevronDownSquare },
  { value: "LINEAR_SCALE", label: "Linear scale", icon: SlidersHorizontal },
  { value: "RATING", label: "Rating", icon: Star },
  { value: "MULTIPLE_CHOICE_GRID", label: "Multiple choice grid", icon: LayoutGrid },
  { value: "CHECKBOX_GRID", label: "Checkbox grid", icon: Grid3x3 },
  { value: "EMAIL", label: "Email", icon: Mail },
  { value: "NUMBER", label: "Number", icon: Hash },
  { value: "PHONE", label: "Phone", icon: Phone },
  { value: "DATE", label: "Date", icon: Calendar },
];

export function QuestionCard({
  question,
  index,
  totalQuestions,
  isSelected,
  onSelect,
  onChange,
  onDuplicate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onAddQuestionAfter,
  isDarkTheme = false,
  themeCardClass,
  isQuizMode = false,
}: QuestionCardProps) {
  const [isMoreOptionsOpen, setIsMoreOptionsOpen] = useState(false);
  const [isAnswerKeyOpen, setIsAnswerKeyOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [newCorrectText, setNewCorrectText] = useState("");

  const answerKey = question.answerKey;
  const answerKeyPoints = answerKey?.points ?? 0;
  const answerKeyMode = answerKey?.mode ?? "exact";
  const correctOptionIds = answerKey?.correctOptionIds ?? [];
  const correctTextAnswers = answerKey?.correctTextAnswers ?? [];

  const updateAnswerKey = (updates: Partial<NonNullable<BuilderQuestion["answerKey"]>>) => {
    onChange({
      answerKey: {
        mode: answerKey?.mode ?? "exact",
        points: answerKey?.points ?? 1,
        correctOptionIds: answerKey?.correctOptionIds,
        correctTextAnswers: answerKey?.correctTextAnswers,
        feedback: answerKey?.feedback,
        ...updates,
      },
    });
  };

  const toggleCorrectOption = (optId: string) => {
    const isMulti = question.type === "CHECKBOX";
    const exists = correctOptionIds.includes(optId);
    const nextIds = isMulti
      ? exists
        ? correctOptionIds.filter((id) => id !== optId)
        : [...correctOptionIds, optId]
      : exists
        ? []
        : [optId];
    updateAnswerKey({ correctOptionIds: nextIds });
  };

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: question.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const hasDescription =
    question.description !== null && question.description !== undefined;
  const isTextType = [
    "SHORT_TEXT",
    "LONG_TEXT",
    "EMAIL",
    "PHONE",
    "NUMBER",
  ].includes(question.type);

  const textLengthSetting = () => {
    if (question.settings?.minLength) return "MIN";
    if (question.settings?.maxLength) return "MAX";
    return "NONE";
  };

  const handleLengthModeChange = (mode: string) => {
    const current = question.settings || {};
    if (mode === "NONE") {
      onChange({
        settings: {
          ...current,
          minLength: undefined,
          maxLength: undefined,
        },
      });
    } else if (mode === "MIN") {
      onChange({
        settings: {
          ...current,
          minLength: current.minLength || 5,
          maxLength: undefined,
        },
      });
    } else if (mode === "MAX") {
      onChange({
        settings: {
          ...current,
          minLength: undefined,
          maxLength: current.maxLength || 100,
        },
      });
    }
  };

  const handleTypeChange = (newType: BuilderQuestionType) => {
    const updates: Partial<BuilderQuestion> = { type: newType };
    const currentSettings = question.settings || {};

    // Preserve options when switching between Choice types
    if (
      ["MULTIPLE_CHOICE", "CHECKBOX", "DROPDOWN"].includes(newType) &&
      (!question.options || question.options.length === 0)
    ) {
      updates.options = [
        { id: `opt-${Date.now()}-1`, label: "Option 1", value: "option_1" },
        { id: `opt-${Date.now()}-2`, label: "Option 2", value: "option_2" },
      ];
    }

    // Initialize defaults for Linear Scale
    if (newType === "LINEAR_SCALE") {
      updates.settings = {
        ...currentSettings,
        min: currentSettings.min ?? 1,
        max: currentSettings.max ?? 5,
        minLabel: currentSettings.minLabel ?? "",
        maxLabel: currentSettings.maxLabel ?? "",
      };
    }

    // Initialize defaults for Rating
    if (newType === "RATING") {
      updates.settings = {
        ...currentSettings,
        minRating: currentSettings.minRating ?? 1,
        maxRating: currentSettings.maxRating ?? 5,
        icon: currentSettings.icon ?? "star",
      };
    }

    // Preserve rows & columns when switching between Grid types
    if (newType === "MULTIPLE_CHOICE_GRID" || newType === "CHECKBOX_GRID") {
      updates.settings = {
        ...currentSettings,
        rows:
          currentSettings.rows && currentSettings.rows.length > 0
            ? currentSettings.rows
            : [
                { id: `row-${Date.now()}-1`, label: "Row 1", value: "row_1" },
                { id: `row-${Date.now()}-2`, label: "Row 2", value: "row_2" },
              ],
        columns:
          currentSettings.columns && currentSettings.columns.length > 0
            ? currentSettings.columns
            : [
                { id: `col-${Date.now()}-1`, label: "Column 1", value: "col_1" },
                { id: `col-${Date.now()}-2`, label: "Column 2", value: "col_2" },
                { id: `col-${Date.now()}-3`, label: "Column 3", value: "col_3" },
              ],
      };
    }

    onChange(updates);
  };

  const handleAddOption = () => {
    const currentOptions = question.options || [];
    const nextIdx = currentOptions.length + 1;
    const newOpt: QuestionOption = {
      id: `opt-${Date.now()}`,
      label: `Option ${nextIdx}`,
      value: `option_${nextIdx}`,
    };
    onChange({ options: [...currentOptions, newOpt] });
  };

  const handleUpdateOption = (optId: string, newLabel: string) => {
    const currentOptions = question.options || [];
    onChange({
      options: currentOptions.map((opt) =>
        opt.id === optId
          ? {
              ...opt,
              label: newLabel,
              value: newLabel.toLowerCase().replace(/\s+/g, "_") || opt.value,
            }
          : opt
      ),
    });
  };

  const handleRemoveOption = (optId: string) => {
    const currentOptions = question.options || [];
    if (currentOptions.length <= 1) return;
    onChange({ options: currentOptions.filter((opt) => opt.id !== optId) });
  };

  const borderCls = isDarkTheme ? "border-white/10" : "border-zinc-200";
  const textPrimaryCls = isDarkTheme ? "text-zinc-100" : "text-zinc-900";
  const textSecondaryCls = isDarkTheme ? "text-zinc-300" : "text-zinc-600";
  const textMutedCls = isDarkTheme ? "text-zinc-400" : "text-zinc-500";
  const inputLineCls = isDarkTheme
    ? "border-white/20 text-zinc-100 placeholder:text-zinc-500 focus:border-violet-400"
    : "border-zinc-200 text-zinc-800 placeholder:text-zinc-400 focus:border-violet-500";
  const panelBoxCls = isDarkTheme
    ? "bg-white/5 border-white/10"
    : "bg-zinc-50 border-zinc-200";
  const fieldControlCls = isDarkTheme
    ? "bg-zinc-900 border-white/15 text-zinc-100 placeholder:text-zinc-500"
    : "bg-white border-zinc-200 text-zinc-800 placeholder:text-zinc-400";
  const iconBtnCls = isDarkTheme
    ? "text-zinc-400 hover:text-zinc-100 hover:bg-white/10"
    : "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100";

  return (
    <div
      id={`question-card-${question.id}`}
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={cn(
        "w-full rounded-xl border transition-all duration-150 relative group",
        themeCardClass
          ? themeCardClass
          : isDarkTheme
            ? "bg-zinc-900 border-zinc-800"
            : "bg-white border-zinc-200",
        isDragging && "opacity-50 ring-1 ring-[#563BFA] z-50",
        isSelected
          ? "border-[#563BFA] ring-1 ring-[#563BFA]/30"
          : isDarkTheme
            ? "hover:border-white/25"
            : "hover:border-neutral-300"
      )}
    >
      {/* Top Bar inside card: Drag handle + Question Number Badge + Move Buttons + Duplicate + Delete */}
      <div
        className={cn(
          "px-4 sm:px-5 pt-3.5 pb-2 flex items-center justify-between border-b",
          borderCls
        )}
      >
        <div className="flex items-center gap-2">
          {/* Drag Handle */}
          <button
            type="button"
            {...attributes}
            {...listeners}
            className={cn("p-1 rounded cursor-grab active:cursor-grabbing transition-colors", iconBtnCls)}
            title="Drag to reorder"
            aria-label="Drag handle"
          >
            <GripVertical className="w-4 h-4" />
          </button>

          {/* Question Number Badge */}
          <span
            className={cn(
              "text-[10px] font-mono uppercase font-semibold px-2 py-0.5 rounded border",
              isDarkTheme
                ? "text-zinc-300 bg-white/10 border-white/15"
                : "text-zinc-600 bg-zinc-100 border-zinc-200"
            )}
          >
            Q{index + 1}
          </span>
        </div>

        {/* Action icons: Move Up, Move Down, Duplicate, Delete */}
        <div className="flex items-center gap-1">
          {/* Accessible Move Up Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMoveUp();
            }}
            disabled={index === 0}
            className={cn(
              "p-1.5 rounded-lg transition-colors",
              index === 0
                ? isDarkTheme
                  ? "text-zinc-700 cursor-not-allowed"
                  : "text-zinc-300 cursor-not-allowed"
                : iconBtnCls
            )}
            title="Move question up"
            aria-label={`Move question ${index + 1} up`}
          >
            <ChevronUp className="w-4 h-4" />
          </button>

          {/* Accessible Move Down Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMoveDown();
            }}
            disabled={index === totalQuestions - 1}
            className={cn(
              "p-1.5 rounded-lg transition-colors",
              index === totalQuestions - 1
                ? isDarkTheme
                  ? "text-zinc-700 cursor-not-allowed"
                  : "text-zinc-300 cursor-not-allowed"
                : iconBtnCls
            )}
            title="Move question down"
            aria-label={`Move question ${index + 1} down`}
          >
            <ChevronDown className="w-4 h-4" />
          </button>

          <div className={cn("w-[1px] h-4 mx-1", isDarkTheme ? "bg-white/15" : "bg-zinc-200")} />

          {/* Duplicate Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate();
            }}
            className={cn("p-1.5 rounded-lg transition-colors", iconBtnCls)}
            title="Duplicate question"
            aria-label="Duplicate question"
          >
            <Copy className="w-4 h-4" />
          </button>

          {/* Delete Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
            title="Delete question"
            aria-label="Delete question"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Card Content */}
      <div className="p-5 sm:p-6 space-y-4">
        {/* Row: Question Title & Type Picker */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <input
            type="text"
            value={question.label}
            onChange={(e) => onChange({ label: e.target.value })}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
                e.stopPropagation();
                e.currentTarget.select();
              } else if (
                (e.key === "Backspace" || e.key === "Delete") &&
                !question.label.trim()
              ) {
                e.preventDefault();
                if (typeof window !== "undefined" && window.confirm("Delete this empty question?")) {
                  onDelete();
                }
              }
            }}
            placeholder="Untitled question"
            maxLength={300}
            className={cn(
              "flex-1 text-sm sm:text-base font-bold bg-transparent border-0 border-b border-transparent focus:border-violet-500 focus:outline-none py-1.5 transition-colors selection:bg-[#563BFA]/20 selection:text-[#563BFA]",
              isDarkTheme ? "text-zinc-50 placeholder:text-zinc-500" : "text-zinc-900 placeholder:text-zinc-400"
            )}
            aria-label="Question title"
            {...getDefaultTextSelectProps("Untitled question", {
              onBlur: () => {
                if (!question.label || !question.label.trim()) {
                  onChange({ label: "Untitled question" });
                }
              },
            })}
          />

          {/* Categorized Question Type Selector */}
          <QuestionTypeSelector
            value={question.type}
            onChange={handleTypeChange}
            isDarkTheme={isDarkTheme}
          />
        </div>

        {/* Optional Question Description (if present) */}
        {hasDescription ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={question.description || ""}
              onChange={(e) => onChange({ description: e.target.value })}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
                  e.stopPropagation();
                  e.currentTarget.select();
                }
              }}
              placeholder="Description / helper text (optional)"
              maxLength={500}
              className={cn("flex-1 text-xs bg-transparent border-0 border-b border-transparent focus:outline-none py-1 transition-colors selection:bg-[#563BFA]/20 selection:text-[#563BFA]", isDarkTheme ? "text-zinc-300 placeholder:text-zinc-500 focus:border-white/30" : "text-zinc-600 placeholder:text-zinc-400 focus:border-zinc-300")}
              aria-label="Question helper text"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange({ description: null });
              }}
              className={cn("p-1 rounded-md transition-colors", textMutedCls)}
              title="Remove description"
              aria-label="Remove description"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="pt-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange({ description: "" });
              }}
              className={cn("inline-flex items-center gap-1 text-[11px] font-medium hover:text-violet-400 transition-colors cursor-pointer", textMutedCls)}
            >
              <Plus className="w-3 h-3" />
              <span>Add description</span>
            </button>
          </div>
        )}

        {/* Answer Key Configuration Panel */}
        {isAnswerKeyOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="rounded-xl border border-violet-500/40 bg-[#181526] text-zinc-100 p-3.5 space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-200">
              <ClipboardCheck className="w-4 h-4 text-violet-400" aria-hidden="true" />
              <span>Answer Key Configuration</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => updateAnswerKey({ mode: "exact" })}
                  className={cn(
                    "h-8 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer",
                    answerKeyMode === "exact"
                      ? "border-violet-400 bg-violet-600/30 text-white"
                      : "border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10"
                  )}
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Exact answer (Right/Wrong)</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateAnswerKey({ mode: "any_accepted" })}
                  className={cn(
                    "h-8 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer",
                    answerKeyMode === "any_accepted"
                      ? "border-violet-400 bg-violet-600/30 text-white"
                      : "border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10"
                  )}
                >
                  <span>Any answer accepted</span>
                </button>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-300">
                <span>Points:</span>
                <input
                  type="number"
                  min={0}
                  max={1000}
                  value={answerKey?.points ?? 1}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    updateAnswerKey({ points: Number.isFinite(val) && val >= 0 ? val : 0 });
                  }}
                  aria-label="Question points"
                  className="w-16 h-8 px-2 rounded-lg border border-white/15 bg-zinc-900 text-zinc-100 text-xs text-center focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </label>
            </div>
            {answerKeyMode === "exact" &&
              isTextType && (
                <div className="space-y-2 pt-1 border-t border-white/10">
                  <span className="text-[11px] font-medium text-zinc-300 block">
                    Accepted correct answers (case-insensitive)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {correctTextAnswers.map((ans, idx) => (
                      <span
                        key={`${ans}-${idx}`}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-[11px] font-medium"
                      >
                        {ans}
                        <button
                          type="button"
                          onClick={() =>
                            updateAnswerKey({
                              correctTextAnswers: correctTextAnswers.filter((_, i) => i !== idx),
                            })
                          }
                          className="hover:text-white cursor-pointer"
                          aria-label={`Remove correct answer ${ans}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newCorrectText}
                      onChange={(e) => setNewCorrectText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && newCorrectText.trim()) {
                          e.preventDefault();
                          updateAnswerKey({
                            correctTextAnswers: [...correctTextAnswers, newCorrectText.trim()],
                          });
                          setNewCorrectText("");
                        }
                      }}
                      placeholder="Type correct answer and press Enter"
                      className="flex-1 h-8 px-2.5 rounded-lg border border-white/15 bg-zinc-900 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newCorrectText.trim()) return;
                        updateAnswerKey({
                          correctTextAnswers: [...correctTextAnswers, newCorrectText.trim()],
                        });
                        setNewCorrectText("");
                      }}
                      className="h-8 px-3 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}
          </div>
        )}

        {/* Lightweight Interactive Question Respondent Preview & Placeholder Editor */}
        <div className="pt-2">
          {question.type === "SHORT_TEXT" && (
            <input
              type="text"
              value={question.settings?.placeholder ?? ""}
              onChange={(e) =>
                onChange({
                  settings: {
                    ...(question.settings || {}),
                    placeholder: e.target.value,
                  },
                })
              }
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
                  e.stopPropagation();
                  e.currentTarget.select();
                }
              }}
              placeholder="Short answer text"
              className={cn("w-full sm:w-2/3 border-b-2 py-1.5 text-xs font-medium bg-transparent focus:outline-none transition-colors selection:bg-[#563BFA]/20 selection:text-[#563BFA]", inputLineCls)}
              aria-label="Short answer placeholder"
            />
          )}

          {question.type === "LONG_TEXT" && (
            <textarea
              rows={2}
              value={question.settings?.placeholder ?? ""}
              onChange={(e) =>
                onChange({
                  settings: {
                    ...(question.settings || {}),
                    placeholder: e.target.value,
                  },
                })
              }
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
                  e.stopPropagation();
                  e.currentTarget.select();
                }
              }}
              placeholder="Paragraph answer text"
              className={cn("w-full rounded-xl border p-2.5 text-xs font-medium bg-transparent focus:outline-none resize-none transition-colors selection:bg-[#563BFA]/20 selection:text-[#563BFA]", inputLineCls)}
              aria-label="Paragraph placeholder"
            />
          )}

          {question.type === "EMAIL" && (
            <input
              type="text"
              value={question.settings?.placeholder ?? ""}
              onChange={(e) =>
                onChange({
                  settings: {
                    ...(question.settings || {}),
                    placeholder: e.target.value,
                  },
                })
              }
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
                  e.stopPropagation();
                  e.currentTarget.select();
                }
              }}
              placeholder="name@example.com"
              className={cn("w-full sm:w-2/3 border-b-2 py-1.5 text-xs font-medium bg-transparent focus:outline-none transition-colors selection:bg-[#563BFA]/20 selection:text-[#563BFA]", inputLineCls)}
              aria-label="Email placeholder"
            />
          )}

          {question.type === "PHONE" && (
            <input
              type="text"
              value={question.settings?.placeholder ?? ""}
              onChange={(e) =>
                onChange({
                  settings: {
                    ...(question.settings || {}),
                    placeholder: e.target.value,
                  },
                })
              }
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
                  e.stopPropagation();
                  e.currentTarget.select();
                }
              }}
              placeholder="+1 (555) 000-0000"
              className={cn("w-full sm:w-2/3 border-b-2 py-1.5 text-xs font-medium bg-transparent focus:outline-none transition-colors selection:bg-[#563BFA]/20 selection:text-[#563BFA]", inputLineCls)}
              aria-label="Phone placeholder"
            />
          )}

          {question.type === "NUMBER" && (
            <input
              type="text"
              value={question.settings?.placeholder ?? ""}
              onChange={(e) =>
                onChange({
                  settings: {
                    ...(question.settings || {}),
                    placeholder: e.target.value,
                  },
                })
              }
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
                  e.stopPropagation();
                  e.currentTarget.select();
                }
              }}
              placeholder="Numeric value (e.g. 42)"
              className={cn("w-full sm:w-1/2 border-b-2 py-1.5 text-xs font-medium bg-transparent focus:outline-none transition-colors selection:bg-[#563BFA]/20 selection:text-[#563BFA]", inputLineCls)}
              aria-label="Number placeholder"
            />
          )}

          {question.type === "DATE" && (
            <div className={cn("w-full sm:w-1/2 border-b-2 py-2 text-xs font-medium flex items-center gap-2", borderCls, textMutedCls)}>
              <Calendar className={cn("w-4 h-4", textMutedCls)} />
              <span>dd / mm / yyyy</span>
            </div>
          )}

          {(question.type === "MULTIPLE_CHOICE" ||
            question.type === "CHECKBOX" ||
            question.type === "DROPDOWN") && (
            <div className="space-y-2">
              {(question.options || []).map((opt, i) => {
                const isCorrectOpt = (isQuizMode || isAnswerKeyOpen) && answerKeyMode === "exact" && correctOptionIds.includes(opt.id);
                return (
                <div
                  key={opt.id || i}
                  onClick={
                    isAnswerKeyOpen && answerKeyMode === "exact"
                      ? (e) => {
                          e.stopPropagation();
                          toggleCorrectOption(opt.id);
                        }
                      : undefined
                  }
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg transition-colors",
                    isAnswerKeyOpen && answerKeyMode === "exact" && "px-2.5 py-1.5 cursor-pointer",
                    isCorrectOpt
                      ? "bg-emerald-500/15 border border-emerald-500/40 px-2.5 py-1.5"
                      : isAnswerKeyOpen && answerKeyMode === "exact"
                        ? "border border-transparent hover:bg-white/5"
                        : ""
                  )}
                >
                  {isCorrectOpt ? (
                    <div className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  ) : question.type === "MULTIPLE_CHOICE" ? (
                    <div className={cn("w-4 h-4 rounded-full border shrink-0", isDarkTheme ? "border-white/30" : "border-zinc-300")} />
                  ) : null}
                  {!isCorrectOpt && question.type === "CHECKBOX" && (
                    <div className={cn("w-4 h-4 rounded-md border shrink-0", isDarkTheme ? "border-white/30" : "border-zinc-300")} />
                  )}
                  {!isCorrectOpt && question.type === "DROPDOWN" && (
                    <span className={cn("text-xs font-mono w-4", textMutedCls)}>{i + 1}.</span>
                  )}

                  <input
                    type="text"
                    value={opt.label}
                    readOnly={isAnswerKeyOpen}
                    onChange={(e) => handleUpdateOption(opt.id, e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
                        e.stopPropagation();
                        e.currentTarget.select();
                      } else if (
                        e.key === "Enter" &&
                        i === (question.options || []).length - 1 &&
                        onAddQuestionAfter
                      ) {
                        e.preventDefault();
                        onAddQuestionAfter();
                      }
                    }}
                    placeholder={`Option ${i + 1}`}
                    {...getDefaultTextSelectProps(/^option\s+\d+$/i, {
                      onClick: (e) => {
                        if (isAnswerKeyOpen && answerKeyMode === "exact") {
                          e.stopPropagation();
                          toggleCorrectOption(opt.id);
                        }
                      },
                    })}
                    className={cn(
                      "flex-1 text-xs bg-transparent border-0 border-b border-transparent focus:border-violet-400 focus:outline-none py-1 transition-colors selection:bg-[#563BFA]/20 selection:text-[#563BFA]",
                      isCorrectOpt
                        ? isDarkTheme
                          ? "text-emerald-200 font-semibold"
                          : "text-emerald-900 font-semibold"
                        : textPrimaryCls,
                      isAnswerKeyOpen && "cursor-pointer"
                    )}
                  />

                  {isCorrectOpt && (
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold shrink-0",
                      isDarkTheme
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-emerald-500/15 text-emerald-800"
                    )}>
                      <Check className="w-3 h-3" />
                      Correct answer
                    </span>
                  )}

                  {(question.options || []).length > 1 && !isAnswerKeyOpen && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(opt.id)}
                      className={cn("p-1 rounded-md hover:text-rose-500 transition-colors", textMutedCls)}
                      title="Remove option"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                );
              })}

              <button
                type="button"
                onClick={handleAddOption}
                className="mt-1 text-xs font-semibold text-violet-600 hover:text-violet-700 dark:text-violet-400 flex items-center gap-1.5 py-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add option</span>
              </button>
            </div>
          )}

          {question.type === "LINEAR_SCALE" && (() => {
            const scaleMin = question.settings?.min ?? 1;
            const scaleMax = question.settings?.max ?? 5;
            const values = Array.from(
              { length: Math.max(2, scaleMax - scaleMin + 1) },
              (_, i) => scaleMin + i
            );
            return (
              <div className="space-y-3 py-1">
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <select
                    aria-label="Scale minimum"
                    value={scaleMin}
                    onChange={(e) =>
                      onChange({
                        settings: {
                          ...question.settings,
                          min: parseInt(e.target.value, 10),
                        },
                      })
                    }
                    className={cn("h-8 px-2.5 rounded-lg border text-xs cursor-pointer focus:outline-none", fieldControlCls)}
                  >
                    <option value={0}>0</option>
                    <option value={1}>1</option>
                  </select>
                  <span className={textMutedCls}>to</span>
                  <select
                    aria-label="Scale maximum"
                    value={scaleMax}
                    onChange={(e) =>
                      onChange({
                        settings: {
                          ...question.settings,
                          max: parseInt(e.target.value, 10),
                        },
                      })
                    }
                    className={cn("h-8 px-2.5 rounded-lg border text-xs cursor-pointer focus:outline-none", fieldControlCls)}
                  >
                    {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={question.settings?.minLabel || ""}
                    onChange={(e) =>
                      onChange({
                        settings: { ...question.settings, minLabel: e.target.value },
                      })
                    }
                    placeholder={`${scaleMin} label (optional)`}
                    className={cn("h-8 px-2.5 rounded-lg border text-xs focus:outline-none", fieldControlCls)}
                  />
                  <input
                    type="text"
                    value={question.settings?.maxLabel || ""}
                    onChange={(e) =>
                      onChange({
                        settings: { ...question.settings, maxLabel: e.target.value },
                      })
                    }
                    placeholder={`${scaleMax} label (optional)`}
                    className={cn("h-8 px-2.5 rounded-lg border text-xs focus:outline-none", fieldControlCls)}
                  />
                </div>

                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  {values.map((v) => (
                    <span
                      key={v}
                      className={cn(
                        "w-8 h-8 rounded-lg border text-xs font-semibold flex items-center justify-center",
                        panelBoxCls,
                        textSecondaryCls
                      )}
                    >
                      {v}
                    </span>
                  ))}
                </div>
              </div>
            );
          })()}

          {(question.type === "MULTIPLE_CHOICE_GRID" ||
            question.type === "CHECKBOX_GRID") && (() => {
            const rows = question.settings?.rows || [];
            const columns = question.settings?.columns || [];
            const updateList = (
              field: "rows" | "columns",
              next: QuestionOption[]
            ) =>
              onChange({
                settings: {
                  ...question.settings,
                  [field]: next,
                },
              });

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-1">
                {(["rows", "columns"] as const).map((field) => {
                  const list = field === "rows" ? rows : columns;
                  const titleLabel = field === "rows" ? "Rows" : "Columns";
                  return (
                    <div key={field} className={cn("p-3 rounded-xl border space-y-2", panelBoxCls)}>
                      <span className={cn("text-[11px] font-bold uppercase tracking-wider block", textMutedCls)}>
                        {titleLabel}
                      </span>
                      {list.map((item, idx) => (
                        <div key={item.id || idx} className="flex items-center gap-2">
                          {field === "columns" && (
                            <span
                              className={cn(
                                "w-3.5 h-3.5 border shrink-0",
                                question.type === "MULTIPLE_CHOICE_GRID" ? "rounded-full" : "rounded-sm",
                                isDarkTheme ? "border-white/30" : "border-zinc-300"
                              )}
                            />
                          )}
                          <input
                            type="text"
                            value={item.label}
                            onChange={(e) =>
                              updateList(
                                field,
                                list.map((it) =>
                                  it.id === item.id
                                    ? {
                                        ...it,
                                        label: e.target.value,
                                        value:
                                          e.target.value.toLowerCase().replace(/\s+/g, "_") ||
                                          it.value,
                                      }
                                    : it
                                )
                              )
                            }
                            className={cn("flex-1 text-xs bg-transparent border-0 border-b border-transparent focus:border-violet-400 focus:outline-none py-0.5", textPrimaryCls)}
                          />
                          {list.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateList(
                                  field,
                                  list.filter((it) => it.id !== item.id)
                                )
                              }
                              className={cn("p-0.5 hover:text-rose-500", textMutedCls)}
                              aria-label={`Remove ${field.slice(0, -1)}`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          updateList(field, [
                            ...list,
                            {
                              id: `${field}-${Date.now()}`,
                              label: `${field === "rows" ? "Row" : "Column"} ${list.length + 1}`,
                              value: `${field === "rows" ? "row" : "col"}_${list.length + 1}`,
                            },
                          ])
                        }
                        className="text-xs font-semibold text-violet-500 hover:text-violet-400 inline-flex items-center gap-1 pt-0.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add {field === "rows" ? "row" : "column"}
                      </button>
                    </div>
                  );
                })}
              </div>
            );
          })()}

          {question.type === "RATING" && (() => {
            const ratingIcon = question.settings?.icon || "star";
            const RatingGlyph =
              ratingIcon === "heart"
                ? Heart
                : ratingIcon === "thumbs_up"
                  ? ThumbsUp
                  : Star;
            const iconColorCls =
              ratingIcon === "heart"
                ? "text-rose-400 fill-rose-400/35"
                : ratingIcon === "thumbs_up"
                  ? "text-sky-400 fill-sky-400/30"
                  : "text-amber-400 fill-amber-400/40";
            return (
              <div className="flex items-center gap-2 py-1 flex-wrap">
                {Array.from(
                  { length: question.settings?.maxRating || 5 },
                  (_, i) => i + 1
                ).map((idxVal) => (
                  <div
                    key={idxVal}
                    className={cn("p-2 rounded-xl border flex items-center justify-center", panelBoxCls, textMutedCls)}
                  >
                    <RatingGlyph className={cn("w-5 h-5", iconColorCls)} />
                  </div>
                ))}
                <span className={cn("text-xs ml-2", textMutedCls)}>
                  (1 to {question.settings?.maxRating || 5} scale)
                </span>
              </div>
            );
          })()}
        </div>

        {/* Bottom controls inside card: More Options + Answer Key + Feedback + Required + Done */}
        <div className={cn("pt-3 border-t flex flex-wrap items-center justify-between gap-2.5", borderCls)}>
          <div className="flex items-center gap-2 flex-wrap">
            {/* More options button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMoreOptionsOpen((prev) => !prev);
              }}
              aria-expanded={isMoreOptionsOpen}
              aria-controls={`more-options-${question.id}`}
              className={cn(
                "inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500",
                isMoreOptionsOpen
                  ? isDarkTheme
                    ? "bg-violet-500/20 text-violet-200 border-violet-400/40"
                    : "bg-violet-50 text-violet-700 border-violet-200 shadow-2xs"
                  : isDarkTheme
                    ? "bg-white/5 text-zinc-200 border-white/15 hover:bg-white/10"
                    : "bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100"
              )}
            >
              <span>More options</span>
              {isMoreOptionsOpen ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (!answerKey) {
                  updateAnswerKey({ mode: "exact", points: 1 });
                }
                setIsAnswerKeyOpen((prev) => !prev);
              }}
              aria-expanded={isAnswerKeyOpen}
              className={cn(
                "inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-xl border transition-colors cursor-pointer",
                isAnswerKeyOpen
                  ? "bg-violet-600/25 text-violet-200 border-violet-400/60"
                  : isDarkTheme
                    ? "bg-violet-500/10 text-violet-300 border-violet-500/30 hover:bg-violet-500/20"
                    : "bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100"
              )}
            >
              <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Answer key · {answerKeyPoints} pt{answerKeyPoints === 1 ? "" : "s"}</span>
            </button>

            {isAnswerKeyOpen && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFeedbackOpen((prev) => !prev);
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-xl border transition-colors cursor-pointer",
                  isDarkTheme
                    ? "bg-white/5 text-zinc-200 border-white/15 hover:bg-white/10"
                    : "bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100"
                )}
              >
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Feedback for answers</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Required Toggle */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <span className={cn("text-xs font-semibold", textSecondaryCls)}>
                Required
              </span>
              <input
                type="checkbox"
                checked={question.required}
                onChange={(e) => onChange({ required: e.target.checked })}
                className="sr-only peer"
                aria-label="Required question"
              />
              <div className={cn("w-9 h-5 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-violet-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-600 relative", isDarkTheme ? "bg-zinc-700 after:border-zinc-500" : "bg-zinc-200 after:border-zinc-300")} />
            </label>

            {isAnswerKeyOpen && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsAnswerKeyOpen(false);
                  setIsFeedbackOpen(false);
                }}
                className="h-8 px-4 rounded-xl bg-[#5B3DF5] hover:bg-[#4B2EE0] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                Done
              </button>
            )}
          </div>
        </div>

        {/* Inline Answer Feedback Editor */}
        {isAnswerKeyOpen && isFeedbackOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl border border-white/10 bg-zinc-900/60"
          >
            <div>
              <label className="block text-[11px] font-semibold text-emerald-300 mb-1">
                Correct answer feedback
              </label>
              <input
                type="text"
                value={answerKey?.feedback?.correct || ""}
                onChange={(e) =>
                  updateAnswerKey({
                    feedback: { ...answerKey?.feedback, correct: e.target.value },
                  })
                }
                placeholder="Great job!"
                className="w-full h-8 px-2.5 rounded-lg border border-white/15 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-rose-300 mb-1">
                Incorrect answer feedback
              </label>
              <input
                type="text"
                value={answerKey?.feedback?.incorrect || ""}
                onChange={(e) =>
                  updateAnswerKey({
                    feedback: { ...answerKey?.feedback, incorrect: e.target.value },
                  })
                }
                placeholder="Review the concept and try again."
                className="w-full h-8 px-2.5 rounded-lg border border-white/15 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
              />
            </div>
          </div>
        )}

        {/* Inline Expandable More Options Area */}
        {isMoreOptionsOpen && (
          <div
            id={`more-options-${question.id}`}
            onClick={(e) => e.stopPropagation()}
            className={cn("mt-3 pt-3 border-t space-y-3.5 animate-in fade-in-50 duration-150", borderCls)}
          >
            {/* Section Header */}
            <div className="flex items-center justify-between">
              <span className={cn("text-[11px] font-bold uppercase tracking-wider", textMutedCls)}>
                Question Configuration
              </span>
            </div>

            {/* Description toggle */}
            <div className={cn("flex items-center justify-between py-2 px-3.5 rounded-xl border", panelBoxCls)}>
              <div>
                <span className={cn("text-xs font-semibold block", textPrimaryCls)}>
                  Add description
                </span>
                <span className={cn("text-[11px]", textMutedCls)}>
                  Show helper text under title
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hasDescription}
                  onChange={(e) =>
                    onChange({
                      description: e.target.checked ? "" : null,
                    })
                  }
                  className="sr-only peer"
                  aria-label="Toggle description"
                />
                <div className={cn("w-9 h-5 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-600", isDarkTheme ? "bg-zinc-700 after:border-zinc-500" : "bg-zinc-200 after:border-zinc-300")} />
              </label>
            </div>

            {/* Placeholder Text (for text types) */}
            {isTextType && (
              <div className={cn("p-3.5 rounded-xl border space-y-1.5", panelBoxCls)}>
                <label
                  htmlFor={`panel-placeholder-${question.id}`}
                  className={cn("block text-xs font-semibold", textSecondaryCls)}
                >
                  Placeholder text
                </label>
                <input
                  id={`panel-placeholder-${question.id}`}
                  type="text"
                  value={question.settings?.placeholder ?? ""}
                  onChange={(e) =>
                    onChange({
                      settings: {
                        ...(question.settings || {}),
                        placeholder: e.target.value,
                      },
                    })
                  }
                  placeholder="e.g. Type your answer here..."
                  maxLength={200}
                  className={cn("w-full h-9 px-3 rounded-lg border text-xs font-medium focus:outline-none focus:ring-2 focus:ring-violet-500/20", fieldControlCls)}
                />
              </div>
            )}

            {/* Response Validation (for text types) */}
            {isTextType && (
              <div className={cn("p-3.5 rounded-xl border space-y-3", panelBoxCls)}>
                <span className={cn("text-xs font-bold block", textPrimaryCls)}>
                  Response validation
                </span>

                {/* Text Length Mode */}
                <div>
                  <label
                    htmlFor={`length-mode-${question.id}`}
                    className={cn("block text-[11px] font-semibold mb-1", textSecondaryCls)}
                  >
                    Text length
                  </label>
                  <select
                    id={`length-mode-${question.id}`}
                    value={textLengthSetting()}
                    onChange={(e) => handleLengthModeChange(e.target.value)}
                    className={cn("w-full h-8 px-2.5 rounded-lg border text-xs focus:outline-none cursor-pointer", fieldControlCls)}
                  >
                    <option value="NONE">No limit</option>
                    <option value="MIN">Minimum character count</option>
                    <option value="MAX">Maximum character count</option>
                  </select>
                </div>

                {textLengthSetting() === "MIN" && (
                  <div>
                    <label
                      htmlFor={`min-len-${question.id}`}
                      className={cn("block text-[11px] font-semibold mb-1", textSecondaryCls)}
                    >
                      Minimum characters
                    </label>
                    <input
                      id={`min-len-${question.id}`}
                      type="number"
                      min={1}
                      max={5000}
                      value={question.settings?.minLength || 5}
                      onChange={(e) =>
                        onChange({
                          settings: {
                            ...question.settings,
                            minLength: parseInt(e.target.value, 10) || 1,
                          },
                        })
                      }
                      className={cn("w-full h-8 px-2.5 rounded-lg border text-xs focus:outline-none", fieldControlCls)}
                    />
                  </div>
                )}

                {textLengthSetting() === "MAX" && (
                  <div>
                    <label
                      htmlFor={`max-len-${question.id}`}
                      className={cn("block text-[11px] font-semibold mb-1", textSecondaryCls)}
                    >
                      Maximum characters
                    </label>
                    <input
                      id={`max-len-${question.id}`}
                      type="number"
                      min={1}
                      max={5000}
                      value={question.settings?.maxLength || 100}
                      onChange={(e) =>
                        onChange({
                          settings: {
                            ...question.settings,
                            maxLength: parseInt(e.target.value, 10) || 100,
                          },
                        })
                      }
                      className={cn("w-full h-8 px-2.5 rounded-lg border text-xs focus:outline-none", fieldControlCls)}
                    />
                  </div>
                )}

                {/* Pattern */}
                <div>
                  <label
                    htmlFor={`pattern-${question.id}`}
                    className={cn("block text-[11px] font-semibold mb-1", textSecondaryCls)}
                  >
                    Pattern
                  </label>
                  <input
                    id={`pattern-${question.id}`}
                    type="text"
                    placeholder="e.g. [0-9]+"
                    value={question.settings?.pattern || ""}
                    onChange={(e) =>
                      onChange({
                        settings: {
                          ...question.settings,
                          pattern: e.target.value,
                        },
                      })
                    }
                    className={cn("w-full h-8 px-2.5 rounded-lg border text-xs focus:outline-none", fieldControlCls)}
                  />
                </div>

                {/* Custom Error Message */}
                <div>
                  <label
                    htmlFor={`custom-err-${question.id}`}
                    className={cn("block text-[11px] font-semibold mb-1", textSecondaryCls)}
                  >
                    Custom error message
                  </label>
                  <input
                    id={`custom-err-${question.id}`}
                    type="text"
                    placeholder="Enter error message"
                    value={question.settings?.customErrorMessage || ""}
                    onChange={(e) =>
                      onChange({
                        settings: {
                          ...question.settings,
                          customErrorMessage: e.target.value,
                        },
                      })
                    }
                    className={cn("w-full h-8 px-2.5 rounded-lg border text-xs focus:outline-none", fieldControlCls)}
                  />
                </div>
              </div>
            )}

            {/* Rating Settings (for RATING type) */}
            {question.type === "RATING" && (
              <div className={cn("p-3.5 rounded-xl border space-y-3", panelBoxCls)}>
                <span className={cn("text-xs font-bold block", textPrimaryCls)}>
                  Rating scale
                </span>
                <div>
                  <label
                    htmlFor={`rating-scale-${question.id}`}
                    className={cn("block text-[11px] font-semibold mb-1", textSecondaryCls)}
                  >
                    Maximum rating
                  </label>
                  <select
                    id={`rating-scale-${question.id}`}
                    value={question.settings?.maxRating || 5}
                    onChange={(e) =>
                      onChange({
                        settings: {
                          ...question.settings,
                          maxRating: parseInt(e.target.value, 10) || 5,
                        },
                      })
                    }
                    className={cn("w-full h-8 px-2.5 rounded-lg border text-xs focus:outline-none cursor-pointer", fieldControlCls)}
                  >
                    {[3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 5 ? "(Default)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <span className={cn("block text-[11px] font-semibold mb-1.5", textSecondaryCls)}>
                    Icon
                  </span>
                  <div className="flex items-center gap-2">
                    {(
                      [
                        { id: "star", label: "Star", Icon: Star },
                        { id: "heart", label: "Heart", Icon: Heart },
                        { id: "thumbs_up", label: "Thumbs up", Icon: ThumbsUp },
                      ] as const
                    ).map(({ id, label, Icon }) => {
                      const active = (question.settings?.icon || "star") === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() =>
                            onChange({
                              settings: { ...question.settings, icon: id },
                            })
                          }
                          aria-pressed={active}
                          aria-label={label}
                          className={cn(
                            "h-8 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors",
                            active
                              ? "border-[#7c3aed] bg-[#7c3aed]/15 text-violet-300"
                              : fieldControlCls
                          )}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Choice Settings */}
            {(question.type === "MULTIPLE_CHOICE" ||
              question.type === "CHECKBOX" ||
              question.type === "DROPDOWN") && (
              <div className={cn("p-3.5 rounded-xl border space-y-2.5", panelBoxCls)}>
                <span className={cn("text-xs font-bold block", textPrimaryCls)}>
                  Choice options
                </span>
                <label className="flex items-center justify-between gap-2 text-xs cursor-pointer">
                  <span className={textSecondaryCls}>Shuffle option order</span>
                  <input
                    type="checkbox"
                    checked={Boolean(question.settings?.shuffleOptions)}
                    onChange={(e) =>
                      onChange({
                        settings: {
                          ...question.settings,
                          shuffleOptions: e.target.checked,
                        },
                      })
                    }
                    className="accent-[#7c3aed]"
                  />
                </label>
                {question.type !== "DROPDOWN" && (
                  <label className="flex items-center justify-between gap-2 text-xs cursor-pointer">
                    <span className={textSecondaryCls}>Include &ldquo;Other&rdquo; option</span>
                    <input
                      type="checkbox"
                      checked={Boolean(question.settings?.allowOther)}
                      onChange={(e) =>
                        onChange({
                          settings: {
                            ...question.settings,
                            allowOther: e.target.checked,
                          },
                        })
                      }
                      className="accent-[#7c3aed]"
                    />
                  </label>
                )}
              </div>
            )}

            {/* Grid Settings */}
            {(question.type === "MULTIPLE_CHOICE_GRID" ||
              question.type === "CHECKBOX_GRID") && (
              <div className={cn("p-3.5 rounded-xl border space-y-2.5", panelBoxCls)}>
                <span className={cn("text-xs font-bold block", textPrimaryCls)}>
                  Grid validation
                </span>
                <label className="flex items-center justify-between gap-2 text-xs cursor-pointer">
                  <span className={textSecondaryCls}>Require a response in each row</span>
                  <input
                    type="checkbox"
                    checked={Boolean(question.settings?.requireResponseInEachRow)}
                    onChange={(e) =>
                      onChange({
                        settings: {
                          ...question.settings,
                          requireResponseInEachRow: e.target.checked,
                        },
                      })
                    }
                    className="accent-[#7c3aed]"
                  />
                </label>
                {question.type === "MULTIPLE_CHOICE_GRID" && (
                  <label className="flex items-center justify-between gap-2 text-xs cursor-pointer">
                    <span className={textSecondaryCls}>Limit to one response per column</span>
                    <input
                      type="checkbox"
                      checked={Boolean(question.settings?.limitOnePerColumn)}
                      onChange={(e) =>
                        onChange({
                          settings: {
                            ...question.settings,
                            limitOnePerColumn: e.target.checked,
                          },
                        })
                      }
                      className="accent-[#7c3aed]"
                    />
                  </label>
                )}
              </div>
            )}

            {/* Conditional Logic Note */}
            <div className={cn("p-3 rounded-xl border text-xs", panelBoxCls, textMutedCls)}>
              <span className={cn("font-semibold block mb-0.5", textSecondaryCls)}>
                Conditional logic
              </span>
              <p className="text-[11px] leading-relaxed">
                Branching rules will be available when the conditional logic engine is fully integrated.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
