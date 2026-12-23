import React from "react";
import { Tv } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Dual-tone cyan (#00AEEF) and sunny yellow (#FFD400) striped broadcast bar
 * anchored along the top of Cartoon Broadcast header cards.
 */
export function CartoonBroadcastBar({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute top-0 left-0 right-0 h-[10px] border-b-2 border-[#111318] z-20",
        "[background-image:repeating-linear-gradient(90deg,#00AEEF_0_24px,#FFD400_24px_48px)]",
        className
      )}
    />
  );
}

/**
 * Boxed Toon Channel eyebrow label for Cartoon Broadcast headers.
 */
export function CartoonBroadcastLabel({
  label = "FORMLY // TOON CHANNEL",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 bg-[#FFD400] text-[#111318] border-2 border-[#111318] rounded-[6px] px-2.5 py-1 text-[10px] font-extrabold tracking-[0.06em] uppercase shadow-[2px_2px_0px_#111318] select-none",
        className
      )}
    >
      <Tv className="w-3 h-3 stroke-[2.5] shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

/**
 * Compact comic mascot kept for playful accents with Cartoon Broadcast colors
 * (cyan cap, sunny yellow star, magenta cheeks, crisp #111318 ink outlines).
 */
export function CartoonMascot({
  className,
  variant = "default",
  decorative = true,
  label = "Cartoon Broadcast mascot",
}: {
  className?: string;
  variant?: "default" | "happy";
  decorative?: boolean;
  label?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("select-none shrink-0", className)}
      aria-hidden={decorative ? "true" : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
    >
      <path
        d="M52 10L53.8 14.2L58 16L53.8 17.8L52 22L50.2 17.8L46 16L50.2 14.2L52 10Z"
        fill="#FFD400"
        stroke="#111318"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="11" cy="47" r="4" fill="#FF3B7F" stroke="#111318" strokeWidth="2" />
      <path
        d="M17 25C17 16.5 23.8 11 32.5 11C40.5 11 46.5 16 47.5 23.5L17 25Z"
        fill="#00AEEF"
        stroke="#111318"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="10" r="3.2" fill="#FFD400" stroke="#111318" strokeWidth="2" />
      <path d="M14 25.5C22 23 41 23 50 25.5" stroke="#111318" strokeWidth="3" strokeLinecap="round" />
      <rect x="15" y="24" width="34" height="29" rx="14.5" fill="#FFFDF7" stroke="#111318" strokeWidth="2.5" />
      <circle cx="21.5" cy="40.5" r="2.6" fill="#FF3B7F" fillOpacity="0.6" />
      <circle cx="42.5" cy="40.5" r="2.6" fill="#FF3B7F" fillOpacity="0.6" />
      {variant === "happy" ? (
        <>
          <path d="M23.5 36.5C24.3 34.3 26.7 34.3 27.5 36.5" stroke="#111318" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M36.5 36.5C37.3 34.3 39.7 34.3 40.5 36.5" stroke="#111318" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="25.5" cy="35.5" r="2.6" fill="#111318" />
          <circle cx="38.5" cy="35.5" r="2.6" fill="#111318" />
          <circle cx="26.3" cy="34.6" r="0.9" fill="#FFFFFF" />
          <circle cx="39.3" cy="34.6" r="0.9" fill="#FFFFFF" />
        </>
      )}
      <path d="M26.5 42.5C28.5 45.8 35.5 45.8 37.5 42.5" stroke="#111318" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Playful broadcast corner doodle with cyan/yellow/magenta comic accents.
 */
export function CartoonHeaderDoodle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none select-none", className)}
      aria-hidden="true"
    >
      <path
        d="M66 26C66 19.373 71.373 14 78 14H94C100.627 14 106 19.373 106 26C106 32.627 100.627 38 94 38H83L75 45V38H78C71.373 38 66 32.627 66 26Z"
        fill="#FFF2B2"
        stroke="#111318"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="79" cy="26" r="2.4" fill="#00AEEF" />
      <circle cx="86" cy="26" r="2.4" fill="#FFD400" stroke="#111318" strokeWidth="1" />
      <circle cx="93" cy="26" r="2.4" fill="#FF3B7F" />
      <path
        d="M118 62L121.2 69.8L129 73L121.2 76.2L118 84L114.8 76.2L107 73L114.8 69.8L118 62Z"
        fill="#FFD400"
        stroke="#111318"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M72 78C78 72 84 84 90 78C96 72 100 81 104 77"
        stroke="#00AEEF"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Broadcast night dotted backdrop shared across Cartoon Broadcast previews and forms.
 */
export const CARTOON_DOT_PATTERN_CLASS =
  "bg-[#101426] [background-image:radial-gradient(rgba(255,255,255,0.12)_1.25px,transparent_1.25px)] [background-size:20px_20px] text-[#111318]";

export const CARTOON_BROADCAST_INPUT_CLASS =
  "bg-white border-2 border-[#111318] rounded-[8px] text-[#111318] placeholder:text-[#4A5065] shadow-[3px_3px_0px_#111318] focus-visible:bg-[#FFF2B2] focus-visible:border-[#111318] focus-visible:ring-0 focus-visible:shadow-[4px_4px_0px_#00AEEF]";
