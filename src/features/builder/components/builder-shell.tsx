"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { AppSidebar } from "@/components/app-shell/app-sidebar";
import { BuilderTopbar } from "./builder-topbar";
import { BuilderTabs, BuilderTab } from "./builder-tabs";
import { FormHeaderEditor } from "./form-header-editor";
import { QuestionList } from "./question-list";
import { QuickActionsToolbar } from "./quick-actions-toolbar";
import { ThemeWorkspace } from "@/features/forms/themes/components/theme-workspace";
import { FORMLY_THEME_CATALOG, findThemePreset } from "@/features/forms/themes/catalog";
import { PRIMARY_COLOR_SWATCHES } from "@/features/forms/themes/tokens";
import { resolveThemeTokens } from "@/features/forms/themes/resolver";
import { ThemedCoverThumbnail } from "@/features/forms/components/themed-cover-thumbnail";
import { ThemeOverrides } from "@/features/forms/themes/schema";
import { FormSettingsPanel } from "./form-settings-panel";
import { PreviewWorkspace } from "./preview/preview-workspace";
import { PublishReviewDialog } from "./publish-review-dialog";
import { useBuilderHistory } from "../hooks/use-builder-history";
import { useDraftAutosave } from "../hooks/use-draft-autosave";
import { calculateTotalPossiblePoints } from "../utils/quiz-scoring";
import {
  BuilderFormDefinition,
  BuilderQuestion,
  BuilderContentBlock,
  BuilderQuestionBlock,
  BuilderImageBlock,
  BuilderCoverImage,
  ensureDefinitionBlocks,
  syncBlocksAndQuestions,
  FormSettings,
} from "../schemas/builder-definition-schema";
import { FormDraftDTO } from "../server/get-form-draft";
import { ImageUploadModal } from "./image-block/image-upload-modal";
import { CoverImageEditorModal } from "./cover-image/cover-image-editor-modal";
import { AiImportModal, AiImportMetadata } from "./ai-import/ai-import-modal";
import {
  CheckCircle2,
  AlertCircle,
  X,
  Monitor,
  Tablet,
  Smartphone,
  ExternalLink,
  Palette,
  Settings as SettingsIcon,
  Sparkles,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ArrowRight,
  PanelRightClose,
  PanelRightOpen,
  Award,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BuilderShellProps {
  initialDraft: FormDraftDTO;
  user?: {
    id: string;
    username: string;
    displayName: string;
  };
}

export function BuilderShell({ initialDraft, user }: BuilderShellProps) {
  const [activeTab, setActiveTabState] = useState<BuilderTab>("questions");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as BuilderTab | null;
      if (
        tabParam &&
        ["questions", "theme", "settings", "preview"].includes(tabParam)
      ) {
        setActiveTabState(tabParam);
      }
    }
  }, []);

  const setActiveTab = useCallback((newTab: BuilderTab) => {
    setActiveTabState(newTab);
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      params.set("tab", newTab);
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}?${params.toString()}`
      );
    }
  }, []);

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    initialDraft.definition.blocks?.[0]?.id ||
      initialDraft.definition.questions?.[0]?.id ||
      null
  );
  const [isPublishDialogOpen, setIsPublishDialogOpen] = useState(false);
  const [isImageUploadOpen, setIsImageUploadOpen] = useState(false);
  const [editingImageBlock, setEditingImageBlock] = useState<BuilderImageBlock | null>(null);
  const [isCoverEditorOpen, setIsCoverEditorOpen] = useState(false);
  const [coverEditorFile, setCoverEditorFile] = useState<File | null>(null);
  const [coverEditorPreviewUrl, setCoverEditorPreviewUrl] = useState<string | null>(null);
  const [isAiImportOpen, setIsAiImportOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // One-screen builder flag (default ON; set NEXT_PUBLIC_ONE_SCREEN_BUILDER=false for legacy tabs)
  const isOneScreenBuilder = process.env.NEXT_PUBLIC_ONE_SCREEN_BUILDER !== "false";
  const [deviceMode, setDeviceMode] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(true);
  const [isThemeCardExpanded, setIsThemeCardExpanded] = useState(true);
  const [isChangeThemeOpen, setIsChangeThemeOpen] = useState(false);
  const [isFullSettingsOpen, setIsFullSettingsOpen] = useState(false);

  const showToast = useCallback((text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4000);
  }, []);

  const handleSelectCoverFile = useCallback((file: File) => {
    setCoverEditorFile(file);
    setCoverEditorPreviewUrl(null);
    setIsCoverEditorOpen(true);
  }, []);

  const handleOpenCoverEditor = useCallback(() => {
    setCoverEditorFile(null);
    setCoverEditorPreviewUrl(null);
    setIsCoverEditorOpen(true);
  }, []);

  const handleCloseCoverEditor = useCallback(() => {
    setIsCoverEditorOpen(false);
    setCoverEditorFile(null);
    setCoverEditorPreviewUrl(null);
  }, []);

  const headerCardRef = useRef<HTMLDivElement>(null);

  // In-memory Undo / Redo history
  const {
    state: definition,
    set: setDefinitionWithHistory,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useBuilderHistory(initialDraft.definition, 50);

  // Cloud debounced autosave
  const {
    status: autosaveStatus,
    error: autosaveError,
    lastSavedAt,
    saveNow,
    retry: retryAutosave,
  } = useDraftAutosave({
    formId: initialDraft.id,
    definition,
    initialRevision: initialDraft.draftRevision,
  });

  // Global keyboard shortcuts (Undo / Redo)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Ignore if user is currently typing inside an input or textarea
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        if (!isInput) {
          e.preventDefault();
          if (e.shiftKey) {
            redo();
          } else {
            undo();
          }
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        if (!isInput) {
          e.preventDefault();
          redo();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo]);

  // Form title change
  const handleTitleChange = useCallback(
    (newTitle: string) => {
      setDefinitionWithHistory((prev) => ({
        ...prev,
        title: newTitle,
      }));
    },
    [setDefinitionWithHistory]
  );

  // Form description change
  const handleDescriptionChange = useCallback(
    (newDesc: string) => {
      setDefinitionWithHistory((prev) => ({
        ...prev,
        description: newDesc,
      }));
    },
    [setDefinitionWithHistory]
  );

  // Add question
  const handleAddQuestion = useCallback(() => {
    const newId = `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newQuestion: BuilderQuestion = {
      id: newId,
      type: "SHORT_TEXT",
      label: "Untitled question",
      description: null,
      required: false,
      settings: {
        placeholder: "Short answer text",
      },
    };
    const newBlock: BuilderQuestionBlock = {
      id: newId,
      kind: "question",
      question: newQuestion,
    };

    setDefinitionWithHistory((prev) => {
      const blocks = ensureDefinitionBlocks(prev);
      let nextBlocks: BuilderContentBlock[];

      if (selectedBlockId) {
        const idx = blocks.findIndex((b) => b.id === selectedBlockId);
        if (idx !== -1) {
          nextBlocks = [
            ...blocks.slice(0, idx + 1),
            newBlock,
            ...blocks.slice(idx + 1),
          ];
        } else {
          nextBlocks = [...blocks, newBlock];
        }
      } else {
        nextBlocks = [...blocks, newBlock];
      }

      const synced = syncBlocksAndQuestions(nextBlocks);
      return {
        ...prev,
        blocks: synced.blocks,
        questions: synced.questions,
      };
    });
    setSelectedBlockId(newId);
  }, [selectedBlockId, setDefinitionWithHistory]);

  const handleAddQuestionAfter = useCallback(
    (afterBlockId: string) => {
      const newId = `q-${Date.now()}`;
      const newQuestion: BuilderQuestion = {
        id: newId,
        type: "SHORT_TEXT",
        label: "Untitled question",
        description: null,
        required: false,
        settings: {
          placeholder: "Short answer text",
        },
      };
      const newBlock: BuilderQuestionBlock = {
        id: newId,
        kind: "question",
        question: newQuestion,
      };
      setDefinitionWithHistory((prev) => {
        const blocks = ensureDefinitionBlocks(prev);
        const idx = blocks.findIndex((b) => b.id === afterBlockId);
        const nextBlocks =
          idx !== -1
            ? [...blocks.slice(0, idx + 1), newBlock, ...blocks.slice(idx + 1)]
            : [...blocks, newBlock];
        const synced = syncBlocksAndQuestions(nextBlocks);
        return {
          ...prev,
          blocks: synced.blocks,
          questions: synced.questions,
        };
      });
      setSelectedBlockId(newId);
    },
    [setDefinitionWithHistory]
  );

  // Import questions (and optional theme/settings metadata) extracted by AI
  const handleConfirmAiImport = useCallback(
    (newQuestions: BuilderQuestion[], metadata?: AiImportMetadata) => {
      if (!newQuestions || newQuestions.length === 0) return;

      const firstNewId = newQuestions[0].id;
      const hasImportedAnswerKey = newQuestions.some((q) => Boolean(q.answerKey));

      setDefinitionWithHistory((prev) => {
        const currentBlocks = ensureDefinitionBlocks(prev);
        const newBlocks: BuilderQuestionBlock[] = newQuestions.map((q) => ({
          id: q.id,
          kind: "question" as const,
          question: q,
        }));
        const nextBlocks = [...currentBlocks, ...newBlocks];
        const synced = syncBlocksAndQuestions(nextBlocks);
        const baseSettings = metadata?.settings ?? prev.settings;
        return {
          ...prev,
          ...(metadata?.themeKey ? { themeKey: findThemePreset(metadata.themeKey).id } : {}),
          ...(metadata?.themeOverrides ? { themeOverrides: metadata.themeOverrides } : {}),
          settings: hasImportedAnswerKey
            ? { ...baseSettings, quizMode: true }
            : baseSettings,
          blocks: synced.blocks,
          questions: synced.questions,
        };
      });

      setSelectedBlockId(firstNewId);
      setIsAiImportOpen(false);
      showToast(
        `Imported ${newQuestions.length} question${newQuestions.length === 1 ? "" : "s"} successfully!`,
        "success"
      );

      // Scroll to the first newly added question
      setTimeout(() => {
        const el = document.getElementById(`question-card-${firstNewId}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 150);
    },
    [setDefinitionWithHistory, showToast]
  );

  // Insert newly confirmed image block
  const handleInsertImage = useCallback(
    (newImageBlock: BuilderImageBlock) => {
      setDefinitionWithHistory((prev) => {
        const blocks = ensureDefinitionBlocks(prev);
        let nextBlocks: BuilderContentBlock[];

        if (selectedBlockId) {
          const idx = blocks.findIndex((b) => b.id === selectedBlockId);
          if (idx !== -1) {
            nextBlocks = [
              ...blocks.slice(0, idx + 1),
              newImageBlock,
              ...blocks.slice(idx + 1),
            ];
          } else {
            nextBlocks = [...blocks, newImageBlock];
          }
        } else {
          nextBlocks = [...blocks, newImageBlock];
        }

        const synced = syncBlocksAndQuestions(nextBlocks);
        return {
          ...prev,
          blocks: synced.blocks,
          questions: synced.questions,
        };
      });
      setSelectedBlockId(newImageBlock.id);
    },
    [selectedBlockId, setDefinitionWithHistory]
  );

  // Update question
  const handleUpdateQuestion = useCallback(
    (questionId: string, updates: Partial<BuilderQuestion>) => {
      setDefinitionWithHistory((prev) => {
        const blocks = ensureDefinitionBlocks(prev).map((b) => {
          if (b.kind === "question" && b.id === questionId) {
            return {
              ...b,
              question: { ...b.question, ...updates },
            };
          }
          return b;
        });
        const synced = syncBlocksAndQuestions(blocks);
        return {
          ...prev,
          blocks: synced.blocks,
          questions: synced.questions,
        };
      });
    },
    [setDefinitionWithHistory]
  );

  // Update image block
  const handleUpdateImageBlock = useCallback(
    (blockId: string, updates: Partial<BuilderImageBlock>) => {
      setDefinitionWithHistory((prev) => {
        const blocks = ensureDefinitionBlocks(prev).map((b) => {
          if (b.kind === "image" && b.id === blockId) {
            return { ...b, ...updates };
          }
          return b;
        });
        const synced = syncBlocksAndQuestions(blocks);
        return {
          ...prev,
          blocks: synced.blocks,
          questions: synced.questions,
        };
      });
    },
    [setDefinitionWithHistory]
  );

  // Save existing image block adjustments from modal
  const handleSaveExistingImageBlock = useCallback(
    (updatedBlock: BuilderImageBlock) => {
      setDefinitionWithHistory((prev) => {
        const blocks = ensureDefinitionBlocks(prev).map((b) => {
          if (b.kind === "image" && b.id === updatedBlock.id) {
            return updatedBlock;
          }
          return b;
        });
        const synced = syncBlocksAndQuestions(blocks);
        return {
          ...prev,
          blocks: synced.blocks,
          questions: synced.questions,
        };
      });
    },
    [setDefinitionWithHistory]
  );

  // Open adjustment modal for existing image
  const handleEditImage = useCallback((block: BuilderImageBlock) => {
    setEditingImageBlock(block);
    setIsImageUploadOpen(true);
  }, []);

  // Duplicate block (question or image)
  const handleDuplicateBlock = useCallback(
    (blockId: string) => {
      let createdId = "";
      setDefinitionWithHistory((prev) => {
        const blocks = ensureDefinitionBlocks(prev);
        const sourceIdx = blocks.findIndex((b) => b.id === blockId);
        if (sourceIdx === -1) return prev;
        const source = blocks[sourceIdx];

        const newId = `${source.kind === "image" ? "img" : "q"}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        createdId = newId;

        let duplicatedBlock: BuilderContentBlock;
        if (source.kind === "image") {
          duplicatedBlock = {
            ...JSON.parse(JSON.stringify(source)),
            id: newId,
          };
        } else {
          duplicatedBlock = {
            id: newId,
            kind: "question",
            question: {
              ...JSON.parse(JSON.stringify(source.question)),
              id: newId,
              label: `${source.question.label} (Copy)`,
            },
          };
        }

        const nextBlocks = [
          ...blocks.slice(0, sourceIdx + 1),
          duplicatedBlock,
          ...blocks.slice(sourceIdx + 1),
        ];

        const synced = syncBlocksAndQuestions(nextBlocks);
        return {
          ...prev,
          blocks: synced.blocks,
          questions: synced.questions,
        };
      });

      if (createdId) {
        setSelectedBlockId(createdId);
      }
    },
    [setDefinitionWithHistory]
  );

  // Delete block (question or image)
  const handleDeleteBlock = useCallback(
    (blockId: string) => {
      let nextSelectedId: string | null = null;
      setDefinitionWithHistory((prev) => {
        const blocks = ensureDefinitionBlocks(prev);
        const nextBlocks = blocks.filter((b) => b.id !== blockId);
        if (selectedBlockId === blockId) {
          nextSelectedId = nextBlocks[0]?.id || null;
        }
        const synced = syncBlocksAndQuestions(nextBlocks);
        return {
          ...prev,
          blocks: synced.blocks,
          questions: synced.questions,
        };
      });

      if (selectedBlockId === blockId) {
        setSelectedBlockId(nextSelectedId);
      }
    },
    [selectedBlockId, setDefinitionWithHistory]
  );

  // Reorder blocks
  const handleReorderBlocks = useCallback(
    (reordered: BuilderContentBlock[]) => {
      setDefinitionWithHistory((prev) => {
        const synced = syncBlocksAndQuestions(reordered);
        return {
          ...prev,
          blocks: synced.blocks,
          questions: synced.questions,
        };
      });
    },
    [setDefinitionWithHistory]
  );

  // Cover image handlers
  const handleSaveCoverImage = useCallback(
    (cover: BuilderCoverImage) => {
      setDefinitionWithHistory((prev) => ({
        ...prev,
        coverImage: cover,
      }));
      setTimeout(() => {
        saveNow();
      }, 50);
    },
    [setDefinitionWithHistory, saveNow]
  );

  const handleRemoveCoverImage = useCallback(() => {
    setDefinitionWithHistory((prev) => {
      const next = { ...prev };
      delete next.coverImage;
      return next;
    });
  }, [setDefinitionWithHistory]);

  // Theme select
  const handleThemeSelect = useCallback(
    (themeKey: string) => {
      setDefinitionWithHistory((prev) => {
        const isSwitchingToNothing = themeKey === "nothing";
        return {
          ...prev,
          themeKey,
          ...(isSwitchingToNothing ? { themeOverrides: undefined } : {}),
        };
      });
    },
    [setDefinitionWithHistory]
  );

  // Theme overrides change
  const handleThemeOverridesChange = useCallback(
    (updates: Partial<ThemeOverrides>) => {
      setDefinitionWithHistory((prev) => ({
        ...prev,
        themeOverrides: {
          ...(prev.themeOverrides || {}),
          ...updates,
        },
      }));
    },
    [setDefinitionWithHistory]
  );

  // Reset theme overrides to defaults
  const handleResetThemeOverrides = useCallback(() => {
    setDefinitionWithHistory((prev) => {
      const next = { ...prev };
      delete next.themeOverrides;
      return next;
    });
  }, [setDefinitionWithHistory]);

  // Settings change
  const handleSettingsChange = useCallback(
    (updatedSettings: Partial<FormSettings>) => {
      setDefinitionWithHistory((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...updatedSettings,
        },
      }));
    },
    [setDefinitionWithHistory]
  );

  // Jump to header card
  const handleFocusHeader = useCallback(() => {
    setSelectedBlockId(null);
    headerCardRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const contentBlocks = ensureDefinitionBlocks(definition);

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex w-full bg-[#FAFAFA] dark:bg-[#090A0B] text-neutral-900 dark:text-neutral-100 transition-colors duration-200">
      {/* Shared Formly Left Sidebar */}
      <div className="hidden lg:block h-full shrink-0 z-40">
        <AppSidebar />
      </div>

      {/* Main Builder Work Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Editor Topbar */}
        <BuilderTopbar
          formId={initialDraft.id}
          title={definition.title || "Untitled form"}
          onTitleChange={handleTitleChange}
          autosaveStatus={autosaveStatus}
          lastSavedAt={lastSavedAt}
          autosaveError={autosaveError}
          onRetryAutosave={retryAutosave}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={undo}
          onRedo={redo}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onPublishClick={() => setIsPublishDialogOpen(true)}
          isPublished={initialDraft.status === "PUBLISHED"}
          onImportWithAi={() => setIsAiImportOpen(true)}
          user={user}
        />

        {/* One-Screen Builder Mode (default ON) vs. Legacy Tabbed Mode */}
        {isOneScreenBuilder ? (() => {
          const themePreset = findThemePreset(definition.themeKey);
          const resolvedTheme = resolveThemeTokens(definition.themeKey, definition.themeOverrides);
          const isDarkCanvas = Boolean(themePreset.isDark);
          const canvasWidthClass =
            deviceMode === "mobile"
              ? "max-w-[390px]"
              : deviceMode === "tablet"
                ? "max-w-[768px]"
                : "max-w-3xl";

          return (
            <>
              {/* Compact One-Screen Sub-bar: Device toggle + Preview as respondent + Panel toggle */}
              <div className="shrink-0 h-11 px-4 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" role="group" aria-label="Canvas device width">
                  {(
                    [
                      { id: "desktop", label: "Desktop", icon: Monitor },
                      { id: "tablet", label: "Tablet", icon: Tablet },
                      { id: "mobile", label: "Mobile", icon: Smartphone },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setDeviceMode(id)}
                      aria-pressed={deviceMode === id}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5]",
                        deviceMode === id
                          ? "bg-[#5B3DF5] text-white shadow-2xs"
                          : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">{label}</span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  {(Boolean(definition.settings?.quizMode) ||
                    calculateTotalPossiblePoints(definition.questions || []) > 0) && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                      <Award className="w-3.5 h-3.5 text-[#7C67FA]" aria-hidden="true" />
                      <span>Total: {calculateTotalPossiblePoints(definition.questions || [])} pts</span>
                    </span>
                  )}
                  <a
                    href={`/f/${initialDraft.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Preview as respondent</span>
                    <span className="sm:hidden">Preview</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setIsRightPanelOpen((v) => !v)}
                    aria-label={isRightPanelOpen ? "Hide inspector panel" : "Show inspector panel"}
                    aria-expanded={isRightPanelOpen}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5]"
                  >
                    {isRightPanelOpen ? (
                      <PanelRightClose className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <PanelRightOpen className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Split Workspace: Center Editable Canvas + Right Collapsible Panel */}
              <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
                <main
                  data-formly-theme={themePreset.id}
                  style={resolvedTheme.backgroundStyle}
                  className={cn(
                    "flex-1 h-full overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#FAFAFA] dark:bg-[#090A0B] transition-colors",
                    resolvedTheme.backgroundClass
                  )}
                >
                  <div className={cn("mx-auto w-full flex items-start gap-4 transition-[max-width] duration-150", canvasWidthClass)}>
                    <div className="flex-1 min-w-0 space-y-4">
                      <div ref={headerCardRef}>
                        <FormHeaderEditor
                          title={definition.title ?? ""}
                          description={definition.description}
                          onTitleChange={handleTitleChange}
                          onDescriptionChange={handleDescriptionChange}
                          isSelected={selectedBlockId === null}
                          onSelect={() => setSelectedBlockId(null)}
                          coverImage={definition.coverImage}
                          onSelectCoverFile={handleSelectCoverFile}
                          onOpenCoverEditor={handleOpenCoverEditor}
                          onOpenCoverUpload={handleOpenCoverEditor}
                          onRemoveCoverImage={handleRemoveCoverImage}
                          formId={initialDraft.id}
                          isDarkTheme={isDarkCanvas}
                          themeCardClass={resolvedTheme.cardClass}
                        />
                      </div>

                      <QuestionList
                        blocks={contentBlocks}
                        selectedBlockId={selectedBlockId}
                        onSelectBlock={setSelectedBlockId}
                        onUpdateQuestion={handleUpdateQuestion}
                        onUpdateImageBlock={handleUpdateImageBlock}
                        onDuplicateBlock={handleDuplicateBlock}
                        onDeleteBlock={handleDeleteBlock}
                        onReorderBlocks={handleReorderBlocks}
                        onAddQuestion={handleAddQuestion}
                        onAddQuestionAfter={handleAddQuestionAfter}
                        onAddImage={() => {
                          setEditingImageBlock(null);
                          setIsImageUploadOpen(true);
                        }}
                        onEditImage={handleEditImage}
                        formId={initialDraft.id}
                        isDarkTheme={isDarkCanvas}
                        themeCardClass={resolvedTheme.cardClass}
                        isQuizMode={Boolean(definition.settings?.quizMode)}
                      />
                    </div>
                  </div>
                </main>

                {/* Right Inspector Rail: Theme, Settings, Import with AI cards */}
                {isRightPanelOpen && (
                  <aside
                    aria-label="Form inspector"
                    className="w-full lg:w-[320px] xl:w-[340px] shrink-0 border-t lg:border-t-0 lg:border-l border-zinc-200 dark:border-zinc-800/90 bg-zinc-50 dark:bg-[#0B0C10] overflow-y-auto max-h-[45vh] lg:max-h-none p-3.5 flex flex-col gap-3.5"
                  >
                    {/* Card 1: Theme */}
                    <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#12131A] p-3.5 space-y-3 shadow-2xs">
                      <button
                        type="button"
                        onClick={() => setIsThemeCardExpanded((v) => !v)}
                        aria-expanded={isThemeCardExpanded}
                        className="w-full flex items-center justify-between text-xs font-bold text-zinc-900 dark:text-white cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Palette className="w-4 h-4 text-[#7C67FA]" aria-hidden="true" />
                          Theme
                        </span>
                        {isThemeCardExpanded ? (
                          <ChevronUp className="w-4 h-4 text-zinc-400" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-zinc-400" aria-hidden="true" />
                        )}
                      </button>

                      {isThemeCardExpanded && (
                        <div className="space-y-3">
                          {/* Mini Preview Card */}
                          <div className="relative aspect-[16/8] w-full rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
                            <ThemedCoverThumbnail themeKey={themePreset.id} />
                            <div className="absolute inset-x-2 bottom-2 px-2.5 py-1.5 rounded-lg bg-zinc-950/75 backdrop-blur-xs border border-white/10 flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-white truncate">
                                {definition.title || "Untitled form"}
                              </span>
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                                Active
                              </span>
                            </div>
                          </div>

                          {/* Theme name + description */}
                          <div>
                            <p className="text-sm font-bold text-zinc-900 dark:text-white">
                              {themePreset.name}
                            </p>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                              {themePreset.description}
                            </p>
                          </div>

                          {/* Change Theme Toggle */}
                          <button
                            type="button"
                            onClick={() => setIsChangeThemeOpen((v) => !v)}
                            aria-expanded={isChangeThemeOpen}
                            className="w-full h-9 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <span>Change Theme</span>
                            <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", isChangeThemeOpen && "rotate-180")} aria-hidden="true" />
                          </button>

                          {/* Expandable compact theme grid */}
                          {isChangeThemeOpen && (
                            <div className="grid grid-cols-2 gap-2 pt-1">
                              {FORMLY_THEME_CATALOG.map((preset) => {
                                const active = preset.id === themePreset.id;
                                return (
                                  <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() => {
                                      handleThemeSelect(preset.id);
                                      setIsChangeThemeOpen(false);
                                    }}
                                    className={cn(
                                      "rounded-lg border overflow-hidden text-left transition-all cursor-pointer",
                                      active
                                        ? "border-[#5B3DF5] ring-2 ring-[#5B3DF5]/30"
                                        : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-400"
                                    )}
                                  >
                                    <div className="aspect-[16/9] w-full">
                                      <ThemedCoverThumbnail themeKey={preset.id} />
                                    </div>
                                    <div className="px-2 py-1 text-[10px] font-semibold text-zinc-800 dark:text-zinc-200 truncate bg-white dark:bg-zinc-900">
                                      {preset.name}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* Accent Color Swatches */}
                          <div className="flex items-center justify-between gap-1.5 pt-0.5 flex-wrap">
                            {PRIMARY_COLOR_SWATCHES.slice(0, 6).map((swatch) => {
                              const active = definition.themeOverrides?.primaryColorKey === swatch.key;
                              return (
                                <button
                                  key={swatch.key}
                                  type="button"
                                  onClick={() => handleThemeOverridesChange({ primaryColorKey: swatch.key })}
                                  title={swatch.label}
                                  aria-label={swatch.label}
                                  aria-pressed={active}
                                  style={{ backgroundColor: swatch.hex }}
                                  className={cn(
                                    "w-7 h-7 rounded-full transition-transform hover:scale-105 cursor-pointer",
                                    active
                                      ? "ring-2 ring-white ring-offset-2 ring-offset-zinc-900 scale-105"
                                      : "ring-1 ring-black/10 dark:ring-white/15"
                                  )}
                                />
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </section>

                    {/* Card 2: Settings (compact real FormSettings controls) */}
                    <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#12131A] p-3.5 space-y-3 shadow-2xs">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-white">
                          <SettingsIcon className="w-4 h-4 text-[#7C67FA]" aria-hidden="true" />
                          Settings
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsFullSettingsOpen((v) => !v)}
                          className="text-[11px] font-semibold text-[#7C67FA] hover:underline cursor-pointer"
                        >
                          {isFullSettingsOpen ? "Compact" : "All"}
                        </button>
                      </div>

                      {!isFullSettingsOpen ? (
                        <div className="space-y-2.5 text-xs">
                          <label className="flex items-center justify-between gap-2 cursor-pointer">
                            <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                              Make this a quiz
                            </span>
                            <input
                              type="checkbox"
                              checked={Boolean(definition.settings?.quizMode)}
                              onChange={(e) => handleSettingsChange({ quizMode: e.target.checked })}
                              className="sr-only peer"
                            />
                            <span className="w-9 h-5 rounded-full bg-zinc-300 dark:bg-zinc-700 peer-checked:bg-[#5B3DF5] relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
                          </label>

                          <label className="flex items-center justify-between gap-2 cursor-pointer">
                            <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                              Show progress bar
                            </span>
                            <input
                              type="checkbox"
                              checked={Boolean(definition.settings?.showProgressIndicator)}
                              onChange={(e) => handleSettingsChange({ showProgressIndicator: e.target.checked })}
                              className="sr-only peer"
                            />
                            <span className="w-9 h-5 rounded-full bg-zinc-300 dark:bg-zinc-700 peer-checked:bg-[#5B3DF5] relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
                          </label>

                          <label className="flex items-center justify-between gap-2 cursor-pointer">
                            <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                              Allow multiple responses
                            </span>
                            <input
                              type="checkbox"
                              checked={Boolean(definition.settings?.allowMultipleSubmissions)}
                              onChange={(e) => handleSettingsChange({ allowMultipleSubmissions: e.target.checked })}
                              className="sr-only peer"
                            />
                            <span className="w-9 h-5 rounded-full bg-zinc-300 dark:bg-zinc-700 peer-checked:bg-[#5B3DF5] relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
                          </label>

                          <label className="flex items-center justify-between gap-2 cursor-pointer">
                            <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                              Password required
                            </span>
                            <input
                              type="checkbox"
                              checked={Boolean(definition.settings?.passwordRequired)}
                              onChange={(e) => handleSettingsChange({ passwordRequired: e.target.checked })}
                              className="sr-only peer"
                            />
                            <span className="w-9 h-5 rounded-full bg-zinc-300 dark:bg-zinc-700 peer-checked:bg-[#5B3DF5] relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
                          </label>

                          <label className="flex items-center justify-between gap-2 cursor-pointer">
                            <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                              One question per page
                            </span>
                            <input
                              type="checkbox"
                              checked={Boolean(definition.settings?.oneQuestionPerPage)}
                              onChange={(e) => handleSettingsChange({ oneQuestionPerPage: e.target.checked })}
                              className="sr-only peer"
                            />
                            <span className="w-9 h-5 rounded-full bg-zinc-300 dark:bg-zinc-700 peer-checked:bg-[#5B3DF5] relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
                          </label>

                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                              Response limit
                            </span>
                            <select
                              aria-label="Response limit"
                              value={definition.settings?.setResponseLimit ? String(definition.settings?.responseLimit || 100) : "none"}
                              onChange={(e) => {
                                if (e.target.value === "none") {
                                  handleSettingsChange({ setResponseLimit: false });
                                } else {
                                  handleSettingsChange({
                                    setResponseLimit: true,
                                    responseLimit: parseInt(e.target.value, 10),
                                  });
                                }
                              }}
                              className="h-8 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5] cursor-pointer"
                            >
                              <option value="none">No limit</option>
                              <option value="50">50</option>
                              <option value="100">100</option>
                              <option value="250">250</option>
                              <option value="500">500</option>
                              <option value="1000">1,000</option>
                            </select>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-1 border-t border-zinc-200 dark:border-zinc-800 -mx-3.5 px-1 max-h-[380px] overflow-y-auto">
                          <FormSettingsPanel
                            formId={initialDraft.id}
                            definition={definition}
                            onTitleChange={handleTitleChange}
                            onDescriptionChange={handleDescriptionChange}
                            onSettingsChange={handleSettingsChange}
                          />
                        </div>
                      )}
                    </section>

                    {/* Card 3: Import with AI */}
                    <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#12131A] p-3.5 space-y-2.5 shadow-2xs">
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-white">
                        <Sparkles className="w-4 h-4 text-[#7C67FA]" aria-hidden="true" />
                        Import with AI
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsAiImportOpen(true)}
                        className="w-full p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/80 hover:border-[#5B3DF5]/60 transition-colors flex items-center justify-between gap-2.5 text-left cursor-pointer group"
                      >
                        <span className="inline-flex items-center gap-2.5 min-w-0">
                          <span className="w-8 h-8 rounded-lg bg-[#5B3DF5]/15 text-[#7C67FA] flex items-center justify-center shrink-0">
                            <Sparkles className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-semibold text-zinc-900 dark:text-white truncate">
                              Describe your form...
                            </span>
                            <span className="block text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                              Let AI create a form for you
                            </span>
                          </span>
                        </span>
                        <span className="w-7 h-7 rounded-full bg-[#5B3DF5] text-white flex items-center justify-center shrink-0 group-hover:bg-[#4B2EE0] transition-colors">
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      </button>
                    </section>
                  </aside>
                )}
              </div>
            </>
          );
        })() : (
        <>
        {/* Legacy Editor Navigation Tabs (NEXT_PUBLIC_ONE_SCREEN_BUILDER=false) */}
        <BuilderTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          questionCount={definition.questions?.length || 0}
          onImportWithAi={() => setIsAiImportOpen(true)}
        />

        {/* Tab View Body */}
        <div className="flex-1 overflow-y-auto min-h-0 bg-[#FAFAFA] dark:bg-[#090A0B]">
          {activeTab === "questions" && (() => {
            const themePreset = findThemePreset(definition.themeKey);
            const resolvedTheme = resolveThemeTokens(definition.themeKey, definition.themeOverrides);
            const isDarkCanvas = Boolean(themePreset.isDark);
            return (
            <main
              data-formly-theme={themePreset.id}
              style={resolvedTheme.backgroundStyle}
              className={cn(
                "h-full w-full p-4 sm:p-6 lg:p-8 overflow-y-auto bg-[#FAFAFA] dark:bg-[#090A0B]",
                resolvedTheme.backgroundClass
              )}
            >
              <div className="max-w-4xl mx-auto flex items-start gap-4 lg:gap-6">
                {/* Central Stack: Header + Question Cards */}
                <div className="flex-1 min-w-0 space-y-4">
                  <div ref={headerCardRef}>
                    <FormHeaderEditor
                      title={definition.title ?? ""}
                      description={definition.description}
                      onTitleChange={handleTitleChange}
                      onDescriptionChange={handleDescriptionChange}
                      isSelected={selectedBlockId === null}
                      onSelect={() => setSelectedBlockId(null)}
                      coverImage={definition.coverImage}
                      onSelectCoverFile={handleSelectCoverFile}
                      onOpenCoverEditor={handleOpenCoverEditor}
                      onOpenCoverUpload={handleOpenCoverEditor}
                      onRemoveCoverImage={handleRemoveCoverImage}
                      formId={initialDraft.id}
                      isDarkTheme={isDarkCanvas}
                      themeCardClass={resolvedTheme.cardClass}
                    />
                  </div>

                  <QuestionList
                    blocks={contentBlocks}
                    selectedBlockId={selectedBlockId}
                    onSelectBlock={setSelectedBlockId}
                    onUpdateQuestion={handleUpdateQuestion}
                    onUpdateImageBlock={handleUpdateImageBlock}
                    onDuplicateBlock={handleDuplicateBlock}
                    onDeleteBlock={handleDeleteBlock}
                    onReorderBlocks={handleReorderBlocks}
                    onAddQuestion={handleAddQuestion}
                    onAddImage={() => {
                      setEditingImageBlock(null);
                      setIsImageUploadOpen(true);
                    }}
                    onEditImage={handleEditImage}
                    formId={initialDraft.id}
                    isDarkTheme={isDarkCanvas}
                    themeCardClass={resolvedTheme.cardClass}
                  />
                </div>

                {/* Floating Quick Actions Toolbar on Right of Canvas */}
                <div className="sticky top-6 hidden sm:block">
                  <QuickActionsToolbar
                    onAddQuestion={handleAddQuestion}
                    onFocusHeader={handleFocusHeader}
                    onAddImage={() => {
                      setEditingImageBlock(null);
                      setIsImageUploadOpen(true);
                    }}
                  />
                </div>
              </div>
            </main>
            );
          })()}

          {activeTab === "theme" && (
            <ThemeWorkspace
              definition={definition}
              onThemeSelect={handleThemeSelect}
              onThemeOverridesChange={handleThemeOverridesChange}
              onResetOverrides={handleResetThemeOverrides}
            />
          )}

          {activeTab === "settings" && (
            <FormSettingsPanel
              formId={initialDraft.id}
              definition={definition}
              onTitleChange={handleTitleChange}
              onDescriptionChange={handleDescriptionChange}
              onSettingsChange={handleSettingsChange}
            />
          )}

          {activeTab === "preview" && (
            <PreviewWorkspace
              formId={initialDraft.id}
              definition={definition}
              onTabChange={setActiveTab}
            />
          )}
        </div>
        </>
        )}
      </div>

      {/* Publish Review Modal */}
      <PublishReviewDialog
        isOpen={isPublishDialogOpen}
        onClose={() => setIsPublishDialogOpen(false)}
        formId={initialDraft.id}
        definition={definition}
        onPublishSuccess={() => {
          saveNow();
        }}
      />

      {/* Image Upload and Adjustment Modal */}
      <ImageUploadModal
        isOpen={isImageUploadOpen}
        onClose={() => {
          setIsImageUploadOpen(false);
          setEditingImageBlock(null);
        }}
        formId={initialDraft.id}
        onInsertImage={handleInsertImage}
        editingBlock={editingImageBlock}
        onSaveExistingBlock={handleSaveExistingImageBlock}
      />

      {/* Cover Image Positioning and Cropping Editor Modal */}
      <CoverImageEditorModal
        isOpen={isCoverEditorOpen}
        onClose={handleCloseCoverEditor}
        formId={initialDraft.id}
        initialFile={coverEditorFile}
        initialPreviewUrl={coverEditorPreviewUrl}
        editingCoverImage={definition.coverImage}
        onSaveCoverImage={handleSaveCoverImage}
      />

      {/* Import with AI Modal */}
      <AiImportModal
        isOpen={isAiImportOpen}
        onClose={() => setIsAiImportOpen(false)}
        formId={initialDraft.id}
        existingQuestionCount={definition.questions?.length || 0}
        onConfirmImport={handleConfirmAiImport}
      />

      {/* Success / Info Toast Alert */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "fixed bottom-6 right-6 z-50 p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-3 shadow-lg animate-in slide-in-from-bottom-2 duration-200 select-none",
            toast.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/80 border-emerald-200 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-200"
              : "bg-red-50 dark:bg-red-950/80 border-red-200 dark:border-red-800/40 text-red-800 dark:text-red-200"
          )}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
          )}
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors ml-2 cursor-pointer"
            aria-label="Dismiss message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
