import React from "react";
import { Cpu } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Signature 4px electric green (#76B900) top accent bar with a subtle angled hardware notch
 * along the left edge, matching the developer hardware console aesthetic.
 */
export function TechGreenTopBar({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("absolute top-0 left-0 right-0 h-[4px] bg-[#76B900] z-20", className)}
    >
      <div
        className="absolute top-[4px] left-0 h-[3px] w-2/5 bg-[#76B900]"
        style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 8px) 100%, 0 100%)" }}
      />
    </div>
  );
}

/**
 * Subtle corner circuit trace motif for Tech Green Dark headers.
 * Purely decorative and kept low-opacity so titles remain crisp and legible.
 */
export function TechGreenCircuitAccent({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none select-none", className)}
      aria-hidden="true"
    >
      <g stroke="#76B900" strokeOpacity="0.22" strokeWidth="1.2">
        <path d="M260 22H190L170 42H120" />
        <path d="M260 48H205L188 65H142" />
        <path d="M260 76H220L200 96H165" />
        <path d="M180 0V20L165 35" />
        <circle cx="120" cy="42" r="2.5" fill="#76B900" fillOpacity="0.35" />
        <circle cx="142" cy="65" r="2.5" fill="#76B900" fillOpacity="0.35" />
        <circle cx="165" cy="96" r="2.5" fill="#76B900" fillOpacity="0.35" />
      </g>
    </svg>
  );
}

/**
 * Formly developer portal eyebrow label (zero third-party brand logos).
 */
export function TechGreenPortalLabel({
  label = "DEVELOPER PORTAL",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 text-[11px] font-bold tracking-[0.08em] uppercase select-none",
        className
      )}
    >
      <Cpu className="w-3.5 h-3.5 text-[#76B900] shrink-0" aria-hidden="true" />
      <span className="text-white">FORMLY</span>
      <span className="text-[#2A2A2A]">|</span>
      <span className="text-[#A0A0A0] font-semibold">{label}</span>
    </div>
  );
}

/**
 * Matte carbon-black canvas with ultra-subtle hardware gridlines.
 */
export const TECH_GREEN_CANVAS_CLASS =
  "bg-[#0A0A0A] text-white [background-image:linear-gradient(to_right,rgba(118,185,0,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(118,185,0,0.04)_1px,transparent_1px)] [background-size:32px_32px]";

export const TECH_GREEN_CARD_CLASS =
  "bg-[#141414] text-white border border-[#2A2A2A] rounded-[2px] shadow-[0_4px_20px_rgba(0,0,0,0.6)]";

export const TECH_GREEN_INPUT_CLASS =
  "bg-[#1E1E1E] border border-[#2A2A2A] rounded-[2px] text-white placeholder:text-[#666666] focus-visible:border-[#76B900] focus-visible:ring-0 focus-visible:shadow-[0_0_0_2px_rgba(118,185,0,0.3)]";
