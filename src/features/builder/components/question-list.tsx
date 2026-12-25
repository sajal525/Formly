"use client";

import React, { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { QuestionCard } from "./question-card";
import { ImageCard } from "./image-block/image-card";
import {
  BuilderContentBlock,
  BuilderQuestion,
  BuilderImageBlock,
} from "../schemas/builder-definition-schema";
import { Plus, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface QuestionListProps {
  blocks: BuilderContentBlock[];
  selectedBlockId: string | null;
  onSelectBlock: (blockId: string) => void;
  onUpdateQuestion: (questionId: string, updates: Partial<BuilderQuestion>) => void;
  onUpdateImageBlock: (blockId: string, updates: Partial<BuilderImageBlock>) => void;
  onDuplicateBlock: (blockId: string) => void;
  onDeleteBlock: (blockId: string) => void;
  onReorderBlocks: (reordered: BuilderContentBlock[]) => void;
  onAddQuestion: () => void;
  onAddQuestionAfter?: (blockId: string) => void;
  onAddImage: () => void;
  onEditImage: (block: BuilderImageBlock) => void;
  formId: string;
  isDarkTheme?: boolean;
  themeCardClass?: string;
  isQuizMode?: boolean;
}

export function QuestionList({
  blocks,
  selectedBlockId,
  onSelectBlock,
  onUpdateQuestion,
  onUpdateImageBlock,
  onDuplicateBlock,
  onDeleteBlock,
  onReorderBlocks,
  onAddQuestion,
  onAddQuestionAfter,
  onAddImage,
  onEditImage,
  formId,
  isDarkTheme = false,
  themeCardClass,
  isQuizMode = false,
}: QuestionListProps) {
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>("");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = blocks.findIndex((b) => b.id === active.id);
      const newIndex = blocks.findIndex((b) => b.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        const reordered = arrayMove(blocks, oldIndex, newIndex);
        onReorderBlocks(reordered);
        setLiveAnnouncement(
          `Block moved from position ${oldIndex + 1} to position ${newIndex + 1}.`
        );
      }
    }
  };

  const handleMoveUp = (index: number) => {
    if (index > 0) {
      const reordered = arrayMove(blocks, index, index - 1);
      onReorderBlocks(reordered);
      setLiveAnnouncement(`Block moved to position ${index}.`);
    }
  };

  const handleMoveDown = (index: number) => {
    if (index < blocks.length - 1) {
      const reordered = arrayMove(blocks, index, index + 1);
      onReorderBlocks(reordered);
      setLiveAnnouncement(`Block moved to position ${index + 2}.`);
    }
  };

  const totalQuestions = blocks.filter((b) => b.kind === "question").length;
  let runningQuestionIndex = 0;

  return (
    <div className="w-full space-y-4">
      {/* Live region for screen reader accessibility */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={blocks.map((b) => b.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-4">
            {blocks.map((block, index) => {
              if (block.kind === "image") {
                return (
                  <ImageCard
                    key={block.id}
                    block={block}
                    index={index}
                    totalBlocks={blocks.length}
                    isSelected={selectedBlockId === block.id}
                    onSelect={() => onSelectBlock(block.id)}
                    onChange={(updates) => onUpdateImageBlock(block.id, updates)}
                    onDuplicate={() => onDuplicateBlock(block.id)}
                    onDelete={() => onDeleteBlock(block.id)}
                    onMoveUp={() => handleMoveUp(index)}
                    onMoveDown={() => handleMoveDown(index)}
                    onEditImage={() => onEditImage(block)}
                    formId={formId}
                  />
                );
              }

              // Question Block
              const questionIdx = runningQuestionIndex++;
              return (
                <React.Fragment key={block.id}>
                  <QuestionCard
                    question={block.question}
                    index={questionIdx}
                    totalQuestions={totalQuestions}
                    isSelected={selectedBlockId === block.id}
                    onSelect={() => onSelectBlock(block.id)}
                    onChange={(updates) => onUpdateQuestion(block.id, updates)}
                    onDuplicate={() => onDuplicateBlock(block.id)}
                    onDelete={() => onDeleteBlock(block.id)}
                    onMoveUp={() => handleMoveUp(index)}
                    onMoveDown={() => handleMoveDown(index)}
                    onAddQuestionAfter={
                      onAddQuestionAfter ? () => onAddQuestionAfter(block.id) : undefined
                    }
                    isDarkTheme={isDarkTheme}
                    themeCardClass={themeCardClass}
                    isQuizMode={isQuizMode}
                  />
                  {index < blocks.length - 1 && (
                    <div className="group/insert relative flex items-center justify-center h-3 -my-1.5 z-10">
                      <div className="opacity-0 group-hover/insert:opacity-100 focus-within:opacity-100 transition-opacity flex items-center gap-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-full px-2 py-0.5 shadow-sm">
                        <button
                          type="button"
                          onClick={() =>
                            onAddQuestionAfter ? onAddQuestionAfter(block.id) : onAddQuestion()
                          }
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5B3DF5] hover:underline px-1 cursor-pointer"
                          aria-label="Add question here"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                          Question
                        </button>
                        <span className="text-zinc-300 dark:text-zinc-700">|</span>
                        <button
                          type="button"
                          onClick={onAddImage}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-600 dark:text-zinc-300 hover:underline px-1 cursor-pointer"
                          aria-label="Add image here"
                        >
                          <ImageIcon className="w-3 h-3" aria-hidden="true" />
                          Image
                        </button>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </SortableContext>
      </DndContext>

      {/* If empty canvas */}
      {blocks.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 space-y-3">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
            No questions or content blocks in this form yet.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button
              type="button"
              onClick={onAddQuestion}
              className="gap-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              Add first question
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onAddImage}
              className="gap-2 text-violet-600 dark:text-violet-400 border-violet-200 dark:border-violet-800 hover:bg-violet-50 dark:hover:bg-violet-950/40 rounded-xl text-xs font-bold"
            >
              <ImageIcon className="w-4 h-4" />
              Add an image
            </Button>
          </div>
        </div>
      ) : (
        /* Full-width stacked action bars below cards matching reference design */
        <div className="flex flex-col gap-2.5 pt-2 pb-6">
          <button
            type="button"
            onClick={onAddQuestion}
            className="w-full h-11 px-5 rounded-xl border border-[#5B3DF5]/70 bg-[#5B3DF5]/10 hover:bg-[#5B3DF5]/20 text-[#6D28D9] dark:text-[#A78BFA] text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add question</span>
          </button>

          <button
            type="button"
            onClick={onAddImage}
            className="w-full h-11 px-5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/70 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5]"
          >
            <ImageIcon className="w-4 h-4" aria-hidden="true" />
            <span>Add image</span>
          </button>
        </div>
      )}
    </div>
  );
}
