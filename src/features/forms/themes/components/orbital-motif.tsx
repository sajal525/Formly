import React from "react";
import { Orbit } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Signature 3px starlight-cyan (#38BDF8) to nebula-violet (#A78BFA) top gradient hairline
 * for Deep Space Orbital header cards.
 */
export function OrbitalTopBar({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#38BDF8] to-[#A78BFA] z-20",
        className
      )}
    />
  );
}

/**
 * Subtle corner orbital rings & starlight accents for Deep Space Orbital headers.
 * Purely decorative so content remains completely legible.
 */
export function OrbitalRingAccent({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none select-none", className)}
      aria-hidden="true"
    >
      <circle cx="170" cy="40" r="64" stroke="#38BDF8" strokeOpacity="0.16" strokeWidth="1" />
      <circle cx="170" cy="40" r="96" stroke="#A78BFA" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="3 5" />
      <circle cx="116" cy="74" r="2.5" fill="#38BDF8" fillOpacity="0.65" />
      <circle cx="192" cy="100" r="1.8" fill="#A78BFA" fillOpacity="0.7" />
      <circle cx="148" cy="18" r="1.4" fill="#F8FAFC" fillOpacity="0.6" />
    </svg>
  );
}

/**
 * Formly orbital telemetry eyebrow label.
 */
export function OrbitalPortalLabel({
  label = "ORBITAL TELEMETRY",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 text-[10px] font-[var(--font-jetbrains-mono),JetBrains_Mono,monospace] font-semibold tracking-[0.12em] uppercase select-none",
        className
      )}
    >
      <Orbit className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
      <span className="text-[#F8FAFC]">FORMLY</span>
      <span className="text-slate-600">|</span>
      <span className="text-[#94A3B8]">{label}</span>
    </div>
  );
}

export const ORBITAL_CANVAS_CLASS =
  "bg-[#030712] text-[#F8FAFC] [background-image:radial-gradient(circle_at_18%_10%,rgba(56,189,248,0.14),transparent_40%),radial-gradient(circle_at_82%_85%,rgba(167,139,250,0.12),transparent_45%)]";

export const ORBITAL_CARD_CLASS =
  "bg-[#0F172A]/75 backdrop-blur-md text-[#F8FAFC] border border-slate-400/20 rounded-[6px] shadow-[0_12px_40px_rgba(0,0,0,0.65)]";

export const ORBITAL_INPUT_CLASS =
  "bg-[#1E293B]/80 border border-slate-400/20 rounded-[6px] text-[#F8FAFC] placeholder:text-[#64748B] focus-visible:border-[#38BDF8] focus-visible:ring-0 focus-visible:shadow-[0_0_0_2px_rgba(56,189,248,0.25)]";
