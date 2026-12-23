import React from "react";
import { findThemePreset } from "@/features/forms/themes/catalog";
import { CartoonMascot } from "@/features/forms/themes/components/cartoon-motif";
import { cn } from "@/lib/utils";

interface ThemedCoverThumbnailProps {
  themeKey?: string | null;
  className?: string;
}

/**
 * Renders a compact, recognizable visual cover thumbnail matching each active Formly theme
 * when a form does not have a custom uploaded cover image.
 */
export function ThemedCoverThumbnail({ themeKey, className }: ThemedCoverThumbnailProps) {
  const preset = findThemePreset(themeKey);

  if (preset.id === "vintage") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "w-full h-full relative overflow-hidden bg-[#DFCCA8] flex items-center justify-center p-3",
          className
        )}
      >
        <div className="w-[84%] border border-[#8B857F] bg-[#FCF6F0] shadow-[4px_4px_0px_#2A2623] overflow-hidden">
          <div className="h-[4px] w-full flex">
            <div className="w-1/2 h-full bg-[#C84B50]" />
            <div className="w-1/2 h-full bg-[#6F9CD0]" />
          </div>
          <div className="p-2.5 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <span className="bg-[#6F9CD0] text-white text-[7px] font-extrabold px-1.5 py-0.5 shadow-[1.5px_1.5px_0px_#2A2623] leading-none">
                Retro
              </span>
              <div className="h-1.5 w-14 bg-[#1A1A1A]" />
            </div>
            <div className="h-2.5 w-full border border-[#2A2623] bg-white shadow-[1.5px_1.5px_0px_#2A2623]" />
            <div className="h-2 w-12 bg-[#C84B50] border border-[#2A2623]" />
          </div>
        </div>
      </div>
    );
  }

  if (preset.id === "tech-green-dark") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "w-full h-full relative overflow-hidden bg-[#0A0A0A] [background-image:linear-gradient(to_right,rgba(118,185,0,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(118,185,0,0.08)_1px,transparent_1px)] [background-size:14px_14px] flex items-center justify-center p-3",
          className
        )}
      >
        <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full bg-[#76B900]/20 blur-xl" />
        <div className="w-[84%] border border-[#2A2A2A] bg-[#141414] rounded-[2px] overflow-hidden shadow-[0_6px_18px_rgba(0,0,0,0.7)] relative z-10">
          <div className="h-[3px] w-full bg-[#76B900]" />
          <div className="p-2.5 space-y-1.5">
            <div className="h-1.5 w-16 bg-white/90 rounded-[1px]" />
            <div className="h-2.5 w-full border border-[#76B900]/65 bg-[#1E1E1E] rounded-[2px]" />
            <div className="h-2 w-12 bg-[#76B900] rounded-[2px]" />
          </div>
        </div>
      </div>
    );
  }

  if (preset.id === "atelier-couture-dark") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "w-full h-full relative overflow-hidden bg-[#070707] flex items-center justify-center p-3",
          className
        )}
      >
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-24 h-12 rounded-full bg-[#C8B28A]/15 blur-xl" />
        <div className="w-[84%] border border-[#C8B28A]/80 bg-[#111111] rounded-[2px] p-2.5 text-center space-y-1.5 relative z-10 shadow-[0_8px_24px_rgba(0,0,0,0.85)]">
          <div className="font-[var(--font-playfair),Playfair_Display,serif] text-[10px] text-[#F7F0EA] tracking-wide leading-tight">
            Atelier Couture
          </div>
          <div className="h-px w-10 mx-auto bg-[#C8B28A]/70" />
          <div className="h-2.5 w-full border border-[#3D362C] bg-[#191817] rounded-[2px]" />
          <div className="h-2 w-14 mx-auto bg-[#F7F0EA] rounded-[2px]" />
        </div>
      </div>
    );
  }

  if (preset.id === "deep-space-mission") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "w-full h-full relative overflow-hidden bg-[#0B0D10] [background-image:radial-gradient(circle_at_85%_15%,rgba(200,169,110,0.22),transparent_48%),radial-gradient(circle_at_15%_85%,rgba(224,60,49,0.18),transparent_50%)] flex items-center justify-center p-3",
          className
        )}
      >
        <div className="w-[84%] border border-[#262B33] bg-[#12161C] rounded-[4px] overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
          <div className="h-[2px] w-full bg-[#C8A96E]" />
          <div className="p-2.5 space-y-1.5">
            <div className="h-1.5 w-16 bg-[#F8FAFC] rounded-[2px]" />
            <div className="h-2.5 w-full border border-[#C8A96E]/60 bg-[#191F27] rounded-[3px]" />
            <div className="flex items-center justify-between">
              <div className="h-2 w-12 bg-[#E03C31] rounded-[2px]" />
              <div className="w-2 h-2 bg-[#C8A96E] rounded-[1px]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (preset.id === "cartoon") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "w-full h-full relative overflow-hidden bg-[#101426] [background-image:radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:10px_10px] flex items-center justify-center p-3",
          className
        )}
      >
        <div className="w-[84%] border-2 border-[#111318] bg-[#FFFDF7] rounded-[8px] shadow-[3px_3px_0px_#111318] overflow-hidden relative">
          <div className="h-[6px] w-full border-b-[1.5px] border-[#111318] [background-image:repeating-linear-gradient(90deg,#00AEEF_0_12px,#FFD400_12px_24px)]" />
          <div className="p-2.5 pr-9 space-y-1.5 relative">
            <div className="h-1.5 w-14 bg-[#111318] rounded-full" />
            <div className="h-2.5 w-full border-[1.5px] border-[#111318] bg-[#FFF2B2] rounded-[4px]" />
            <div className="h-2 w-12 bg-[#00AEEF] border-[1.5px] border-[#111318] rounded-[4px]" />
            <CartoonMascot className="w-7 h-7 absolute right-1 bottom-1" />
          </div>
        </div>
      </div>
    );
  }

  if (preset.id === "gen-z") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "w-full h-full relative overflow-hidden bg-[#F4FA00] flex items-center justify-center p-3",
          className
        )}
      >
        <div className="w-[84%] border-2 border-[#111118] bg-white rounded-[12px] shadow-[3px_3px_0px_#111118] overflow-hidden">
          <div className="bg-[#C4C8FF] px-2.5 py-1.5 border-b-2 border-[#111118] flex items-center justify-between">
            <span className="text-[7px] font-extrabold uppercase tracking-[0.06em] bg-[#2D9A5D] text-white px-1.5 py-0.5 rounded-full border border-[#111118] -rotate-2">
              Drop
            </span>
            <span className="w-2 h-2 rounded-full bg-[#FF7A6B] border border-[#111118]" />
          </div>
          <div className="p-2.5 space-y-1.5">
            <div className="h-2.5 w-full border-[1.5px] border-[#111118] bg-[#FFFDF2] rounded-[6px]" />
            <div className="h-2 w-12 bg-[#111118] rounded-[5px] shadow-[2px_2px_0px_#A88BFA]" />
          </div>
        </div>
      </div>
    );
  }

  if (preset.id === "nothing") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "w-full h-full relative overflow-hidden bg-white [background-image:radial-gradient(#d1d5db_1px,transparent_1px)] [background-size:9px_9px] flex items-center justify-center p-3",
          className
        )}
      >
        <div className="absolute -bottom-3 -left-3 w-12 h-12 rounded-tr-full bg-neutral-950" />
        <div className="w-[84%] border border-neutral-900 bg-white rounded-lg p-2.5 space-y-1.5 relative z-10">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
            <div className="h-1.5 w-16 bg-neutral-950 rounded-full" />
          </div>
          <div className="h-2.5 w-full border border-neutral-300 bg-neutral-50 rounded" />
          <div className="h-2 w-10 bg-neutral-950 rounded-full" />
        </div>
      </div>
    );
  }

  // Fallback for Minimal, Classic Royal, Tech, etc. using the theme's gradient & card tokens
  return (
    <div
      aria-hidden="true"
      className={cn(
        "w-full h-full relative overflow-hidden bg-gradient-to-br flex items-center justify-center p-3",
        preset.gradientClass,
        className
      )}
    >
      <div className={cn("w-[84%] rounded-lg border p-2.5 space-y-1.5 shadow-sm", preset.cardClass)}>
        <div className="flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: preset.accentColor }}
          />
          <div className="h-1.5 w-16 rounded bg-current opacity-35" />
        </div>
        <div className="h-2.5 w-full rounded border border-current/15 bg-current/5" />
        <div
          className="h-2 w-12 rounded-full opacity-90"
          style={{ backgroundColor: preset.accentColor }}
        />
      </div>
    </div>
  );
}
