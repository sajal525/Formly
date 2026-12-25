"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  ChevronDown,
  Check,
  Minus,
  AlignLeft,
  CircleDot,
  CheckSquare,
  ChevronDownSquare,
  SlidersHorizontal,
  Star,
  LayoutGrid,
  Grid3x3,
  Mail,
  Hash,
  Phone,
  Calendar,
} from "lucide-react";
import { BuilderQuestionType } from "../schemas/builder-definition-schema";
import { cn } from "@/lib/utils";

export interface QuestionTypeItem {
  value: BuilderQuestionType;
  label: string;
  icon: React.ElementType;
}

export interface QuestionTypeGroup {
  title: string;
  items: QuestionTypeItem[];
}

export const QUESTION_TYPE_GROUPS: QuestionTypeGroup[] = [
  {
    title: "Text & Q&A Inputs",
    items: [
      { value: "SHORT_TEXT", label: "Short answer", icon: Minus },
      { value: "LONG_TEXT", label: "Paragraph", icon: AlignLeft },
    ],
  },
  {
    title: "Choice & Selection (MCQ)",
    items: [
      { value: "MULTIPLE_CHOICE", label: "Multiple choice", icon: CircleDot },
      { value: "CHECKBOX", label: "Checkboxes", icon: CheckSquare },
      { value: "DROPDOWN", label: "Dropdown", icon: ChevronDownSquare },
    ],
  },
  {
    title: "Scales, Ratings & Grids",
    items: [
      { value: "LINEAR_SCALE", label: "Linear scale", icon: SlidersHorizontal },
      { value: "RATING", label: "Rating", icon: Star },
      { value: "MULTIPLE_CHOICE_GRID", label: "Multiple choice grid", icon: LayoutGrid },
      { value: "CHECKBOX_GRID", label: "Checkbox grid", icon: Grid3x3 },
    ],
  },
];

const FLAT_MENU_ITEMS: QuestionTypeItem[] = QUESTION_TYPE_GROUPS.flatMap((g) => g.items);

const LEGACY_TYPE_META: Record<string, QuestionTypeItem> = {
  EMAIL: { value: "EMAIL", label: "Email", icon: Mail },
  NUMBER: { value: "NUMBER", label: "Number", icon: Hash },
  PHONE: { value: "PHONE", label: "Phone", icon: Phone },
  DATE: { value: "DATE", label: "Date", icon: Calendar },
};

interface QuestionTypeSelectorProps {
  value: BuilderQuestionType;
  onChange: (newType: BuilderQuestionType) => void;
  isDarkTheme?: boolean;
}

export function QuestionTypeSelector({
  value,
  onChange,
  isDarkTheme = false,
}: QuestionTypeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const activeItem =
    FLAT_MENU_ITEMS.find((item) => item.value === value) ||
    LEGACY_TYPE_META[value] ||
    FLAT_MENU_ITEMS[0];

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const openMenu = () => {
    const currentIdx = FLAT_MENU_ITEMS.findIndex((i) => i.value === value);
    setFocusedIndex(currentIdx >= 0 ? currentIdx : 0);
    setIsOpen(true);
  };

  const handleSelect = (nextType: BuilderQuestionType) => {
    onChange(nextType);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % FLAT_MENU_ITEMS.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev - 1 + FLAT_MENU_ITEMS.length) % FLAT_MENU_ITEMS.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const target = FLAT_MENU_ITEMS[focusedIndex];
      if (target) handleSelect(target.value);
    }
  };

  let runningIdx = 0;

  return (
    <div ref={containerRef} className="relative shrink-0" onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Question type"
        onClick={(e) => {
          e.stopPropagation();
          if (isOpen) setIsOpen(false);
          else openMenu();
        }}
        className={cn(
          "h-9 min-w-[140px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-between gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed]",
          isDarkTheme
            ? "bg-[#18181b] border-white/[0.12] text-zinc-100 hover:border-white/25"
            : "bg-zinc-50 border-zinc-200 text-zinc-800 hover:bg-zinc-100"
        )}
      >
        <span className="truncate">{activeItem.label}</span>
        <ChevronDown
          className={cn(
            "w-3.5 h-3.5 shrink-0 opacity-70 transition-transform duration-150",
            isOpen && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Question types"
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 mt-1.5 w-[236px] rounded-xl bg-[#18181b] border border-white/[0.08] shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100"
        >
          {QUESTION_TYPE_GROUPS.map((group, groupIdx) => (
            <div
              key={group.title}
              className={cn(
                groupIdx > 0 && "mt-1 pt-1.5 border-t border-white/[0.06]"
              )}
            >
              <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#9ca3af] select-none">
                {group.title}
              </div>
              <div className="px-1 space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const itemIndex = runningIdx++;
                  const isSelected = value === item.value;
                  const isFocused = focusedIndex === itemIndex;

                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setFocusedIndex(itemIndex)}
                      onClick={() => handleSelect(item.value)}
                      className={cn(
                        "w-full px-2.5 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer text-left",
                        isSelected
                          ? "bg-[#7c3aed] text-white"
                          : isFocused
                            ? "bg-white/[0.08] text-zinc-100"
                            : "text-zinc-200 hover:bg-white/[0.06]"
                      )}
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0 opacity-90" aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
