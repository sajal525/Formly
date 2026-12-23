import React from "react";
import { cn } from "@/lib/utils";

/**
 * Editorial Formly Atelier eyebrow label with champagne-gold tracked uppercase typography.
 */
export function CouturePortalLabel({
  label = "ATELIER COUTURE",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] uppercase select-none text-[#B8ACA0]",
        className
      )}
    >
      <span className="text-[#F7F0EA]">FORMLY</span>
      <span className="text-[#C8B28A]/60">|</span>
      <span className="text-[#C8B28A]">{label}</span>
    </div>
  );
}

/**
 * Delicate centered champagne-gold hairline divider with a diamond centerpiece.
 */
export function CoutureOrnamentDivider({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex items-center justify-center gap-2.5 w-full select-none", className)}
    >
      <span className="h-px flex-1 max-w-[72px] bg-gradient-to-r from-transparent to-[#C8B28A]/70" />
      <span className="w-1 h-1 rounded-full bg-[#C8B28A]/80" />
      <span className="w-2 h-2 rotate-45 border border-[#C8B28A] bg-[#C8B28A]/20" />
      <span className="w-1 h-1 rounded-full bg-[#C8B28A]/80" />
      <span className="h-px flex-1 max-w-[72px] bg-gradient-to-l from-transparent to-[#C8B28A]/70" />
    </div>
  );
}

export const COUTURE_CANVAS_CLASS =
  "bg-[#070707] text-[#F7F0EA] font-[var(--font-dm-sans),DM_Sans,Inter,sans-serif]";

export const COUTURE_SHELL_CLASS =
  "bg-[#111111] text-[#F7F0EA] border border-[#C8B28A]/85 rounded-[2px] shadow-[0_12px_48px_rgba(0,0,0,0.85)]";

export const COUTURE_CARD_CLASS =
  "bg-[#191817]/60 text-[#F7F0EA] border border-[#3D362C] rounded-[2px]";

export const COUTURE_INPUT_CLASS =
  "bg-[#191817] border border-[#3D362C] rounded-[2px] text-[#F7F0EA] placeholder:text-[#6E655D] focus-visible:border-[#C8B28A] focus-visible:ring-0 focus-visible:shadow-[0_0_0_2px_rgba(200,178,138,0.25)]";
