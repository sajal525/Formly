import React from "react";
import { cn } from "@/lib/utils";

/**
 * Editorial 1990s retro print banner (cassette tape, sunglasses, boombox, halftone sand backdrop)
 * used at the top of Vintage forms when no custom cover image is set.
 * Purely decorative so assistive technology skips it cleanly.
 */
export function VintageBannerIllustration({
  title = "RETRO 90s SURVEY",
  subtitle = "VINTAGE WEB SURVEY",
  className,
}: {
  title?: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative w-full overflow-hidden border border-[#8B857F] bg-[#E8D8B8] select-none",
        "shadow-[6px_6px_0px_#2A2623]",
        className
      )}
      style={{ borderRadius: 0 }}
    >
      <svg
        viewBox="0 0 800 185"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto block"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id="vintage-halftone"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2.5" cy="2.5" r="1.1" fill="#8B857F" fillOpacity="0.24" />
          </pattern>
        </defs>

        {/* Sand editorial canvas + subtle halftone */}
        <rect width="800" height="185" fill="#E8D8B8" />
        <rect width="800" height="185" fill="url(#vintage-halftone)" />

        {/* Diagonal graphic rays behind left/right illustrations */}
        <polygon points="0,0 165,0 120,185 0,185" fill="#FCF6F0" fillOpacity="0.45" />
        <polygon points="650,0 800,0 800,185 695,185" fill="#FCF6F0" fillOpacity="0.45" />

        {/* Accent bars & squiggles */}
        <rect x="210" y="24" width="66" height="8" fill="#C84B50" />
        <rect x="372" y="152" width="56" height="8" fill="#C84B50" />
        <path
          d="M526 30L534 22L542 30L550 22L558 30L566 22L574 30"
          stroke="#8B857F"
          strokeWidth="2.5"
          strokeLinecap="square"
          fill="none"
        />
        <line x1="518" y1="158" x2="600" y2="132" stroke="#2A2623" strokeWidth="2.5" />
        <line x1="528" y1="168" x2="610" y2="142" stroke="#8B857F" strokeWidth="2" />

        {/* Cassette Tape (Left, tilted) */}
        <g transform="translate(18, 22) rotate(-14 70 46)">
          <rect x="0" y="0" width="140" height="88" fill="#FCF6F0" stroke="#2A2623" strokeWidth="3" />
          <rect x="10" y="10" width="120" height="50" fill="#6F9CD0" stroke="#2A2623" strokeWidth="2.5" />
          <rect x="18" y="18" width="104" height="14" fill="#FCF6F0" stroke="#2A2623" strokeWidth="1.5" />
          {/* Tape reels */}
          <circle cx="46" cy="46" r="11" fill="#FCF6F0" stroke="#2A2623" strokeWidth="2.5" />
          <circle cx="46" cy="46" r="4.5" fill="#2A2623" />
          <circle cx="94" cy="46" r="11" fill="#FCF6F0" stroke="#2A2623" strokeWidth="2.5" />
          <circle cx="94" cy="46" r="4.5" fill="#2A2623" />
          <rect x="57" y="42" width="26" height="8" fill="#2A2623" />
          {/* Bottom trapezoid */}
          <polygon points="26,88 38,68 102,68 114,88" fill="#E1CEAA" stroke="#2A2623" strokeWidth="2.5" />
          <circle cx="52" cy="79" r="3" fill="#2A2623" />
          <circle cx="88" cy="79" r="3" fill="#2A2623" />
        </g>

        {/* Retro Sunglasses (Bottom-left) */}
        <g transform="translate(72, 118) rotate(-8 60 28)">
          <path d="M4 10H116L110 42H70L60 22L50 42H10L4 10Z" fill="#FCF6F0" stroke="#2A2623" strokeWidth="3" />
          <polygon points="12,15 51,15 46,37 16,37" fill="#2A2623" />
          <polygon points="69,15 108,15 104,37 74,37" fill="#2A2623" />
          <line x1="20" y1="31" x2="36" y2="17" stroke="#FCF6F0" strokeWidth="2" />
          <line x1="77" y1="31" x2="93" y2="17" stroke="#FCF6F0" strokeWidth="2" />
        </g>

        {/* Sunglasses (Top-right) */}
        <g transform="translate(624, 14) rotate(12 60 26)">
          <path d="M4 8H116L108 40H70L60 20L50 40H12L4 8Z" fill="#FCF6F0" stroke="#2A2623" strokeWidth="3" />
          <polygon points="12,13 51,13 46,35 16,35" fill="#2A2623" />
          <polygon points="69,13 108,13 104,35 74,35" fill="#2A2623" />
          <line x1="22" y1="29" x2="38" y2="15" stroke="#FCF6F0" strokeWidth="2" />
          <line x1="78" y1="29" x2="94" y2="15" stroke="#FCF6F0" strokeWidth="2" />
        </g>

        {/* Boombox (Bottom-right) */}
        <g transform="translate(612, 82) rotate(10 86 48)">
          {/* Handle */}
          <path d="M36 0H136V18H124V10H48V18H36V0Z" fill="#2A2623" />
          {/* Body */}
          <rect x="0" y="18" width="172" height="82" fill="#FCF6F0" stroke="#2A2623" strokeWidth="3" />
          <rect x="6" y="24" width="160" height="16" fill="#E1CEAA" stroke="#2A2623" strokeWidth="2" />
          <rect x="16" y="29" width="46" height="6" fill="#C84B50" />
          <rect x="112" y="29" width="42" height="6" fill="#6F9CD0" />
          {/* Speakers */}
          <circle cx="38" cy="70" r="22" fill="#E1CEAA" stroke="#2A2623" strokeWidth="2.5" />
          <circle cx="38" cy="70" r="13" fill="#2A2623" />
          <circle cx="38" cy="70" r="5" fill="#FCF6F0" />
          <circle cx="134" cy="70" r="22" fill="#E1CEAA" stroke="#2A2623" strokeWidth="2.5" />
          <circle cx="134" cy="70" r="13" fill="#2A2623" />
          <circle cx="134" cy="70" r="5" fill="#FCF6F0" />
          {/* Center Deck */}
          <rect x="68" y="48" width="36" height="28" fill="#FCF6F0" stroke="#2A2623" strokeWidth="2" />
          <rect x="73" y="54" width="26" height="10" fill="#2A2623" />
          <rect x="70" y="80" width="8" height="8" fill="#2A2623" />
          <rect x="82" y="80" width="8" height="8" fill="#C84B50" />
          <rect x="94" y="80" width="8" height="8" fill="#2A2623" />
        </g>

        {/* Center Editorial Title */}
        <text
          x="400"
          y="86"
          textAnchor="middle"
          fill="#1A1A1A"
          fontFamily="var(--font-montserrat), Montserrat, sans-serif"
          fontWeight="800"
          fontSize="42"
          letterSpacing="-0.02em"
        >
          {title}
        </text>

        {/* Dusty Blue Subtitle Tag */}
        <rect x="272" y="100" width="256" height="36" fill="#6F9CD0" />
        <text
          x="400"
          y="125"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="var(--font-montserrat), Montserrat, sans-serif"
          fontWeight="800"
          fontSize="22"
          letterSpacing="0.04em"
        >
          {subtitle}
        </text>
      </svg>
    </div>
  );
}

/**
 * Renders the split Red (#C84B50) / Blue (#6F9CD0) top accent bar for Vintage header cards.
 */
export function VintageSplitAccentBar({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("absolute top-0 left-0 right-0 h-[6px] flex w-full z-20", className)}
    >
      <div className="h-full w-1/2 bg-[#C84B50]" />
      <div className="h-full w-1/2 bg-[#6F9CD0]" />
    </div>
  );
}

/**
 * Splits a form title so the first word appears in the signature dusty-blue boxed highlight
 * with sharp 0px geometry and a solid charcoal offset shadow.
 */
export function VintageHighlightedTitle({
  title,
  accentColor = "#6F9CD0",
  className,
}: {
  title: string;
  accentColor?: string;
  className?: string;
}) {
  const clean = (title || "Untitled form").trim();
  const spaceIdx = clean.indexOf(" ");

  if (spaceIdx === -1) {
    return (
      <span className={className}>
        <span
          className="inline-block text-white px-2.5 py-0.5 shadow-[4px_4px_0px_#2A2623]"
          style={{ backgroundColor: accentColor, borderRadius: 0 }}
        >
          {clean}
        </span>
      </span>
    );
  }

  const firstWord = clean.slice(0, spaceIdx);
  const rest = clean.slice(spaceIdx + 1);

  return (
    <span className={className}>
      <span
        className="inline-block text-white px-2.5 py-0.5 mr-2.5 shadow-[4px_4px_0px_#2A2623]"
        style={{ backgroundColor: accentColor, borderRadius: 0 }}
      >
        {firstWord}
      </span>
      <span>{rest}</span>
    </span>
  );
}

export const VINTAGE_CANVAS_CLASS =
  "bg-[#DFCCA8] text-[#1A1A1A] font-[var(--font-dm-sans),DM_Sans,Inter,sans-serif]";

export const VINTAGE_CARD_CLASS =
  "bg-[#FCF6F0] text-[#1A1A1A] border border-[#8B857F] rounded-none shadow-[6px_6px_0px_#2A2623]";

export const VINTAGE_HEADER_CARD_CLASS =
  "bg-[#FCF6F0] text-[#1A1A1A] border border-[#8B857F] rounded-none shadow-[8px_8px_0px_#2A2623] relative overflow-hidden";
