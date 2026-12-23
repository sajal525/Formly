"use client";

import React from "react";
import { BuilderFormDefinition } from "@/features/builder/schemas/builder-definition-schema";
import { ThemeOverrides } from "../schema";
import { resolveThemeTokens } from "../resolver";
import { Eye, CheckCircle2, ChevronRight, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CartoonMascot,
  CartoonHeaderDoodle,
  CartoonBroadcastBar,
  CartoonBroadcastLabel,
  CARTOON_DOT_PATTERN_CLASS,
} from "./cartoon-motif";
import {
  VintageHighlightedTitle,
  VintageSplitAccentBar,
} from "./vintage-motif";
import {
  TechGreenTopBar,
  TechGreenCircuitAccent,
  TechGreenPortalLabel,
  TECH_GREEN_CANVAS_CLASS,
} from "./tech-green-motif";
import {
  CouturePortalLabel,
  CoutureOrnamentDivider,
  COUTURE_CANVAS_CLASS,
} from "./couture-motif";
import {
  OrbitalTopBar,
  OrbitalRingAccent,
  OrbitalPortalLabel,
  ORBITAL_CANVAS_CLASS,
} from "./orbital-motif";
import {
  MissionTopRule,
  MissionPortalLabel,
  MISSION_CANVAS_CLASS,
} from "./mission-motif";
import {
  GenZStickerBadge,
  GENZ_CANVAS_CLASS,
} from "./genz-motif";

interface ThemePreviewCardProps {
  definition: BuilderFormDefinition;
  themeKey: string;
  themeOverrides?: ThemeOverrides;
}

export function ThemePreviewCard({
  definition,
  themeKey,
  themeOverrides,
}: ThemePreviewCardProps) {
  const resolved = resolveThemeTokens(themeKey, themeOverrides);
  const questions = definition.questions || [];

  return (
    <div className="bg-white dark:bg-[#121417] rounded-xl border border-[#E5E7EB] dark:border-[#27272A] overflow-hidden flex flex-col">
      {/* Header bar of preview card */}
      <div className="px-3.5 py-2.5 border-b border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between font-mono">
        <div className="flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" />
          <h3 className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 uppercase tracking-wider">
            Theme Preview
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded border border-[#E5E7EB] dark:border-[#27272A] bg-neutral-100 dark:bg-[#181B20] text-neutral-600 dark:text-neutral-300">
            {resolved.preset.name}
          </span>
          <span className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded bg-[#563BFA]/10 text-[#563BFA] dark:text-[#a594fd] border border-[#563BFA]/20">
            Live
          </span>
        </div>
      </div>

      {/* Embedded Live Preview Surface */}
      <div
        data-formly-theme={
          resolved.isCartoon
            ? "cartoon-broadcast"
            : resolved.isVintage
              ? "retro-90s-vintage"
              : resolved.isTechGreen
                ? "tech-green-dark"
                : resolved.isCouture
                  ? "atelier-couture-dark"
                  : resolved.isOrbital
                    ? "deep-space-orbital"
                    : resolved.isMission
                      ? "deep-space-mission"
                      : resolved.isGenZ
                        ? "genz-streetwear"
                        : undefined
        }
        style={resolved.backgroundStyle}
        className={cn(
          "w-full min-h-[340px] max-h-[420px] overflow-y-auto p-4 sm:p-5 transition-colors duration-200 scrollbar-thin relative",
          resolved.isNothing
            ? "bg-[#FAFAFA] [background-image:radial-gradient(rgba(0,0,0,0.12)_1px,transparent_1px)] [background-size:12px_12px] text-neutral-950"
            : resolved.isCartoon
              ? resolved.backgroundMode === "solid"
                ? "bg-[#101426] text-[#111318]"
                : CARTOON_DOT_PATTERN_CLASS
              : resolved.isVintage
                ? "bg-[#DFCCA8] text-[#1A1A1A]"
                : resolved.isTechGreen
                  ? TECH_GREEN_CANVAS_CLASS
                  : resolved.isCouture
                    ? COUTURE_CANVAS_CLASS
                    : resolved.isOrbital
                      ? ORBITAL_CANVAS_CLASS
                      : resolved.isMission
                        ? MISSION_CANVAS_CLASS
                        : resolved.isGenZ
                          ? GENZ_CANVAS_CLASS
                          : resolved.backgroundClass
                      ? `bg-gradient-to-br ${resolved.backgroundClass}`
                      : "",
          resolved.isDark ? "text-white" : "text-slate-900"
        )}
      >
        <div className="max-w-md mx-auto space-y-3.5">
          {/* Header Card */}
          <div
            className={cn(
              "border transition-all duration-200 relative overflow-hidden",
              resolved.isVintage
                ? "rounded-none shadow-[6px_6px_0px_#2A2623]"
                : resolved.isTechGreen
                  ? "rounded-[2px]"
                  : "rounded-xl",
              resolved.cardClass,
              resolved.headerPaddingClass,
              resolved.headerAlignment === "center" ? "text-center" : "text-left"
            )}
          >
            {resolved.isVintage && <VintageSplitAccentBar />}
            {resolved.isTechGreen && (
              <>
                <TechGreenTopBar />
                <TechGreenCircuitAccent className="w-40 h-20 absolute top-0 right-0 opacity-80" />
                <TechGreenPortalLabel className="mb-2.5 pt-1 relative z-10" />
              </>
            )}
            {resolved.isCouture && (
              <CouturePortalLabel className="mb-2.5 justify-center relative z-10" />
            )}
            {resolved.isOrbital && (
              <>
                <OrbitalTopBar />
                <OrbitalRingAccent className="w-36 h-20 absolute top-0 right-0 opacity-85" />
                <OrbitalPortalLabel className="mb-2.5 pt-1 relative z-10" />
              </>
            )}
            {resolved.isMission && (
              <>
                <MissionTopRule />
                <MissionPortalLabel className="mb-2.5 pt-1 relative z-10" />
              </>
            )}
            {resolved.isGenZ && (
              <div className="mb-2.5 relative z-10">
                <GenZStickerBadge />
              </div>
            )}
            {resolved.isNothing && (
              <div className="flex items-center gap-1.5 mb-2.5">
                <div className="w-6 h-6 rounded-lg border border-neutral-200 bg-white flex items-center justify-center relative shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 absolute -top-0.5 -right-0.5" />
                  <span className="text-[10px] font-bold">⌘</span>
                </div>
                <span className="text-[9px] font-mono tracking-widest text-neutral-500 uppercase">
                  TECH 01
                </span>
              </div>
            )}

            {resolved.isCartoon && (
              <>
                <CartoonBroadcastBar />
                <CartoonHeaderDoodle className="w-24 h-20 absolute top-3 right-1 opacity-75" />
                <div
                  className={cn(
                    "flex items-center gap-2 mb-2.5 pt-2 relative z-10",
                    resolved.headerAlignment === "center" ? "justify-center" : "justify-start"
                  )}
                >
                  <div className="w-8 h-8 rounded-[8px] border-2 border-[#111318] bg-[#FFFDF7] flex items-center justify-center shadow-[2px_2px_0px_#111318]">
                    <CartoonMascot className="w-7 h-7" />
                  </div>
                  <CartoonBroadcastLabel label="TOON CHANNEL" />
                </div>
              </>
            )}

            {/* Form Title */}
            <h1
              className={cn(
                "text-base sm:text-lg font-bold leading-tight tracking-tight relative z-10",
                resolved.isCartoon && resolved.headerAlignment === "left" && "pr-20",
                resolved.isVintage && "pt-1 font-extrabold",
                resolved.headingFontClass
              )}
            >
              {resolved.isVintage ? (
                <VintageHighlightedTitle title={definition.title || "Untitled form"} />
              ) : (
                definition.title || "Untitled form"
              )}
            </h1>

            {/* Form Description */}
            {definition.description && (
              <p
                className={cn(
                  "text-xs mt-1.5 leading-relaxed",
                  resolved.isVintage
                    ? "text-[#3B3734] border-b border-[#8B857F] pb-2"
                    : "opacity-80",
                  resolved.bodyFontClass
                )}
              >
                {definition.description}
              </p>
            )}

            {/* Accent Highlight Bar */}
            {!resolved.isVintage && !resolved.isTechGreen && !resolved.isCouture && (
              <div
                className={cn(
                  "h-1 w-12 rounded-full mt-3",
                  resolved.headerAlignment === "center" ? "mx-auto" : ""
                )}
                style={{ backgroundColor: resolved.accentColor }}
              />
            )}
            {resolved.isCouture && <CoutureOrnamentDivider className="mt-3" />}
            {resolved.isTechGreen && (
              <div className="mt-2.5">
                <span className="inline-block text-[9px] font-bold uppercase tracking-[0.08em] text-[#76B900] border border-[#76B900]/45 bg-[#1E1E1E] px-2 py-0.5 rounded-[2px]">
                  Active Console
                </span>
              </div>
            )}
            {resolved.isVintage && (
              <p className="text-[10px] font-medium text-[#C84B50] mt-2">
                * Indicates required question
              </p>
            )}
          </div>

          {/* Form Questions */}
          {questions.length === 0 ? (
            <div
              className={cn(
                "p-4 rounded-xl border text-center text-xs opacity-70",
                resolved.cardClass
              )}
            >
              No questions added yet. Add questions in the Questions tab.
            </div>
          ) : (
            questions.slice(0, 3).map((q, idx) => (
              <div
                key={q.id || idx}
                className={cn(
                  "p-3.5 border transition-all duration-200 space-y-2",
                  resolved.isVintage ? "rounded-none" : "rounded-xl",
                  resolved.cardClass
                )}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {resolved.isNothing && (
                      <span className="w-4 h-4 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                    )}
                    {resolved.isCartoon && (
                      <span
                        className="w-5 h-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0 border border-neutral-900"
                        style={{ backgroundColor: resolved.accentColor }}
                      >
                        {idx + 1}
                      </span>
                    )}
                    <label
                      className={cn(
                        "text-xs font-semibold leading-tight",
                        resolved.headingFontClass
                      )}
                    >
                      {resolved.isVintage && <span className="mr-1 font-bold">{idx + 1}.</span>}
                      <span>{q.label || `Question ${idx + 1}`}</span>
                      {q.required && (
                        <span
                          className={cn(
                            "ml-1 font-bold",
                            resolved.isVintage ? "text-[#C84B50]" : "text-red-500"
                          )}
                        >
                          *
                        </span>
                      )}
                    </label>
                  </div>
                </div>

                {q.description && (
                  <p className="text-[11px] opacity-75">{q.description}</p>
                )}

                {/* Simulated Input based on question type */}
                {q.type === "MULTIPLE_CHOICE" ? (
                  <div className="space-y-1.5 pt-1">
                    {(q.options && q.options.length > 0
                      ? q.options.slice(0, 3)
                      : [
                        { id: "1", label: "Option 1" },
                        { id: "2", label: "Option 2" },
                      ]
                    ).map((opt, oIdx) => (
                      <div
                        key={opt.id || oIdx}
                        className={cn(
                          "flex items-center gap-2 text-xs cursor-default px-2.5 py-1.5 border",
                          resolved.isVintage
                            ? "rounded-none"
                            : resolved.isTechGreen
                              ? "rounded-[2px]"
                              : "rounded-lg opacity-90",
                          resolved.isNothing
                            ? oIdx === 0
                              ? "border-neutral-900 bg-neutral-100 font-semibold"
                              : "border-neutral-300 bg-white"
                            : resolved.isCartoon
                              ? oIdx === 0
                                ? "border-[1.5px] border-neutral-950 bg-red-50/70 font-semibold shadow-[1.5px_1.5px_0px_0px_#171717]"
                                : "border-[1.5px] border-neutral-900/60 bg-[#FFFDF8]"
                              : resolved.isVintage
                                ? oIdx === 0
                                  ? "border-[#2A2623] bg-[#E1CEAA]/45 font-semibold"
                                  : "border-transparent bg-transparent"
                                : resolved.isTechGreen
                                  ? oIdx === 0
                                    ? "border-[#76B900]/70 bg-[#76B900]/10 text-white font-semibold"
                                    : "border-[#2A2A2A] bg-[#1E1E1E] text-[#A0A0A0]"
                                  : "border-transparent"
                        )}
                      >
                        <div
                          className={cn(
                            "w-3.5 h-3.5 border flex items-center justify-center shrink-0",
                            resolved.isVintage ? "rounded-none" : "rounded-full"
                          )}
                          style={{
                            borderColor: resolved.isVintage
                              ? "#2A2623"
                              : oIdx === 0
                                ? resolved.accentColor
                                : "currentColor",
                            backgroundColor:
                              resolved.isVintage && oIdx === 0 ? "#6F9CD0" : "transparent",
                          }}
                        >
                          {oIdx === 0 && (
                            resolved.isVintage ? (
                              <span className="text-[8px] font-black text-white leading-none">✕</span>
                            ) : (
                              <div
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: resolved.accentColor }}
                              />
                            )
                          )}
                        </div>
                        <span className="text-[11px]">{opt.label}</span>
                      </div>
                    ))}
                  </div>
                ) : q.type === "RATING" ? (
                  <div className="flex items-center gap-1.5 pt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className="w-4 h-4 fill-amber-400 text-amber-400 stroke-1"
                      />
                    ))}
                  </div>
                ) : (
                  <div
                    className={cn(
                      "h-7 w-full border px-2 flex items-center text-[11px]",
                      resolved.isNothing
                        ? "rounded-md border-neutral-300 bg-white text-neutral-700 opacity-75"
                        : resolved.isCartoon
                          ? "rounded-[8px] border-2 border-[#111318] bg-[#FFF2B2] text-[#111318] shadow-[2px_2px_0px_#111318]"
                          : resolved.isVintage
                            ? "rounded-none border-[#2A2623] bg-white text-[#3B3734] shadow-[3px_3px_0px_#2A2623]"
                            : resolved.isTechGreen
                              ? "rounded-[2px] border-[#2A2A2A] bg-[#1E1E1E] text-[#666666]"
                              : resolved.isDark
                              ? "rounded-md border-white/15 bg-white/5 text-slate-300 opacity-70"
                              : "rounded-md border-slate-200 bg-slate-50 text-slate-500 opacity-70"
                    )}
                  >
                    {q.settings?.placeholder || "Your answer..."}
                  </div>
                )}
              </div>
            ))
          )}

          {/* Submit Action Button */}
          <div className={cn("pt-1", (resolved.isVintage || resolved.isTechGreen || resolved.isCouture || resolved.isOrbital || resolved.isMission || resolved.isGenZ) && "flex items-center gap-2.5")}>
            <button
              type="button"
              disabled
              style={{
                backgroundColor: resolved.isNothing
                  ? "#0A0A0A"
                  : resolved.isVintage
                    ? "#C84B50"
                    : resolved.isTechGreen
                      ? "#76B900"
                      : resolved.isCouture
                        ? "#F7F0EA"
                        : resolved.isOrbital
                          ? "#38BDF8"
                          : resolved.isMission
                            ? "#E03C31"
                            : resolved.isGenZ
                              ? "#111118"
                              : resolved.accentColor,
              }}
              className={cn(
                "h-8 font-semibold text-xs flex items-center justify-center gap-1.5 opacity-95 cursor-default relative overflow-hidden",
                resolved.isCartoon
                  ? "w-full text-white rounded-xl border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#171717] font-bold"
                  : resolved.isVintage
                    ? "px-5 text-white rounded-none border border-[#2A2623] shadow-[3px_3px_0px_#2A2623] text-[11px] font-bold tracking-[0.08em] uppercase"
                    : resolved.isTechGreen
                      ? "flex-1 text-black rounded-[2px] text-[11px] font-extrabold tracking-[0.08em] uppercase"
                      : resolved.isCouture
                        ? "flex-1 text-[#0D0D0D] border border-[#F7F0EA] rounded-[2px] text-[10px] font-bold tracking-[0.14em] uppercase"
                        : resolved.isOrbital
                          ? "flex-1 text-[#030712] rounded-[6px] font-mono text-[11px] font-bold tracking-[0.1em] uppercase"
                          : resolved.isMission
                            ? "flex-1 text-white rounded-[4px] text-[11px] font-bold tracking-[0.12em] uppercase"
                            : resolved.isGenZ
                              ? "flex-1 text-white rounded-[12px] border-2 border-[#111118] shadow-[4px_4px_0px_#A88BFA] text-[11px] font-extrabold tracking-[0.08em] uppercase"
                              : "w-full text-white rounded-lg shadow-sm"
              )}
            >
              <span>{resolved.isVintage || resolved.isTechGreen || resolved.isCouture || resolved.isOrbital || resolved.isMission || resolved.isGenZ ? "Submit" : "Submit Form"}</span>
              {!resolved.isVintage && !resolved.isTechGreen && !resolved.isCouture && !resolved.isOrbital && !resolved.isMission && !resolved.isGenZ && <ChevronRight className="w-3.5 h-3.5" />}
              {resolved.isNothing && (
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 absolute right-3" />
              )}
            </button>
            {resolved.isVintage && (
              <button
                type="button"
                disabled
                className="h-8 px-4 rounded-none bg-[#E1CEAA] text-[#1A1A1A] border border-[#8B857F] text-[11px] font-bold tracking-[0.08em] uppercase cursor-default"
              >
                Clear Form
              </button>
            )}
            {resolved.isTechGreen && (
              <button
                type="button"
                disabled
                className="h-8 px-4 rounded-[2px] bg-transparent text-[#A0A0A0] border border-[#2A2A2A] text-[11px] font-bold tracking-[0.08em] uppercase cursor-default"
              >
                Clear Form
              </button>
            )}
            {resolved.isCouture && (
              <button
                type="button"
                disabled
                className="h-8 px-4 rounded-[2px] bg-transparent text-[#B8ACA0] border border-[#3D362C] text-[10px] font-semibold tracking-[0.14em] uppercase cursor-default"
              >
                Cancel
              </button>
            )}
            {resolved.isOrbital && (
              <button
                type="button"
                disabled
                className="h-8 px-4 rounded-[6px] bg-transparent text-[#94A3B8] border border-slate-400/20 font-mono text-[11px] font-semibold tracking-[0.1em] uppercase cursor-default"
              >
                Clear
              </button>
            )}
            {resolved.isMission && (
              <button
                type="button"
                disabled
                className="h-8 px-4 rounded-[4px] bg-transparent text-[#9AA4B2] border border-[#262B33] text-[11px] font-bold tracking-[0.12em] uppercase cursor-default"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
