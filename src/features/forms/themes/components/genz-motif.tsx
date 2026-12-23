import React from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Tilted mint sticker pill badge for Gen Z Streetwear headers.
 */
export function GenZStickerBadge({
  label = "FORMLY // DROP CLUB",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 bg-[#2D9A5D] text-white border-2 border-[#111118] rounded-full px-3 py-1 text-[10px] font-extrabold tracking-[0.08em] uppercase -rotate-2 shadow-[2px_2px_0px_#111118] select-none",
        className
      )}
    >
      <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export const GENZ_CANVAS_CLASS =
  "bg-[#F4FA00] text-[#111118] font-[var(--font-plus-jakarta),Plus_Jakarta_Sans,DM_Sans,sans-serif]";

export const GENZ_CARD_CLASS =
  "bg-white text-[#111118] border-[2.5px] border-[#111118] rounded-[16px] shadow-[5px_5px_0px_#111118]";

export const GENZ_INPUT_CLASS =
  "bg-white border-2 border-[#111118] rounded-[12px] text-[#111118] placeholder:text-[#3C3C4A] shadow-[3px_3px_0px_#111118] focus-visible:bg-[#FFFDF2] focus-visible:border-[#111118] focus-visible:ring-0 focus-visible:shadow-[4px_4px_0px_#A88BFA]";
