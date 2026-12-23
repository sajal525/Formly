import React from "react";
import { Rocket } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Signature 2px orbital gold (#C8A96E) top hairline rule for Deep Space Mission header cards.
 */
export function MissionTopRule({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("absolute top-0 left-0 right-0 h-[2px] bg-[#C8A96E] z-20", className)}
    />
  );
}

/**
 * Formly Deep Space Missions eyebrow label with signal-red mission marker.
 */
export function MissionPortalLabel({
  label = "DEEP SPACE MISSIONS",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 text-[10px] font-bold tracking-[0.12em] uppercase select-none",
        className
      )}
    >
      <Rocket className="w-3.5 h-3.5 text-[#E03C31] shrink-0" aria-hidden="true" />
      <span className="text-[#F8FAFC]">FORMLY</span>
      <span className="text-[#C8A96E]/60">|</span>
      <span className="text-[#9AA4B2]">{label}</span>
    </div>
  );
}

export const MISSION_CANVAS_CLASS =
  "bg-[#0B0D10] text-[#F8FAFC] [background-image:radial-gradient(circle_at_85%_15%,rgba(200,169,110,0.10),transparent_42%),radial-gradient(circle_at_15%_85%,rgba(224,60,49,0.08),transparent_45%)]";

export const MISSION_CARD_CLASS =
  "bg-[#12161C] text-[#F8FAFC] border border-[#262B33] rounded-[4px] shadow-[0_12px_36px_rgba(0,0,0,0.65)]";

export const MISSION_INPUT_CLASS =
  "bg-[#191F27] border border-[#262B33] rounded-[4px] text-[#F8FAFC] placeholder:text-[#6B7280] focus-visible:border-[#C8A96E] focus-visible:ring-0 focus-visible:shadow-[0_0_0_2px_rgba(200,169,110,0.28)]";
