"use client";

import React, { useState } from "react";
import { Eye, Monitor, Smartphone, Check, ChevronRight } from "lucide-react";
import { BuilderFormDefinition } from "../../schemas/builder-definition-schema";
import { resolveThemeTokens } from "@/features/forms/themes/resolver";
import { CARTOON_DOT_PATTERN_CLASS, CartoonMascot } from "@/features/forms/themes/components/cartoon-motif";
import { VintageHighlightedTitle, VintageSplitAccentBar } from "@/features/forms/themes/components/vintage-motif";
import { TechGreenTopBar, TechGreenPortalLabel, TECH_GREEN_CANVAS_CLASS } from "@/features/forms/themes/components/tech-green-motif";
import { CouturePortalLabel, CoutureOrnamentDivider, COUTURE_CANVAS_CLASS } from "@/features/forms/themes/components/couture-motif";
import { OrbitalTopBar, OrbitalPortalLabel, ORBITAL_CANVAS_CLASS } from "@/features/forms/themes/components/orbital-motif";
import { MissionTopRule, MissionPortalLabel, MISSION_CANVAS_CLASS } from "@/features/forms/themes/components/mission-motif";
import { GenZStickerBadge, GENZ_CANVAS_CLASS } from "@/features/forms/themes/components/genz-motif";
import { cn } from "@/lib/utils";

interface SettingsLivePreviewProps {
  definition: BuilderFormDefinition;
}

export function SettingsLivePreview({ definition }: SettingsLivePreviewProps) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const settings = definition.settings;
  const resolved = resolveThemeTokens(definition.themeKey, definition.themeOverrides);

  const rawQuestions = definition.questions || [];
  // Use defined questions or representative default questions matching the screenshot
  const previewQuestions =
    rawQuestions.length > 0
      ? rawQuestions.slice(0, 3)
      : [
          {
            id: "sample-1",
            type: "SHORT_TEXT" as const,
            label: "What is your full name?",
            required: true,
            settings: { placeholder: "Your answer" },
          },
          {
            id: "sample-2",
            type: "MULTIPLE_CHOICE" as const,
            label: "Select your department",
            required: true,
            options: [
              { id: "opt-1", label: "Computer Engineering", value: "CE" },
              { id: "opt-2", label: "AIML", value: "AIML" },
              { id: "opt-3", label: "Information Technology", value: "IT" },
              { id: "opt-4", label: "Mechanical Engineering", value: "ME" },
            ],
          },
          {
            id: "sample-3",
            type: "EMAIL" as const,
            label: "Enter your email address",
            required: true,
            settings: { placeholder: "yourname@example.com" },
          },
        ];

  // Scoped card and text colors based strictly on theme preset isDark to prevent creator dark mode bleed
  const cardSurfaceClass = resolved.isCartoon || resolved.isVintage || resolved.isTechGreen || resolved.isCouture || resolved.isOrbital || resolved.isMission || resolved.isGenZ
    ? resolved.cardClass
    : resolved.isDark
    ? "bg-slate-900/95 text-white border-white/15 shadow-xl"
    : "bg-white/95 text-slate-900 border-slate-200/90 shadow-sm";

  const inputSurfaceClass = resolved.isCartoon
    ? "border-[1.5px] border-neutral-900/75 bg-[#FFFDF8] text-neutral-800"
    : resolved.isVintage
    ? "border border-[#2A2623] rounded-none bg-white text-[#1A1A1A] shadow-[3px_3px_0px_#2A2623]"
    : resolved.isTechGreen
    ? "border border-[#2A2A2A] rounded-[2px] bg-[#1E1E1E] text-[#A0A0A0]"
    : resolved.isCouture
    ? "border border-[#3D362C] rounded-[2px] bg-[#191817] text-[#B8ACA0]"
    : resolved.isOrbital
    ? "border border-slate-400/20 rounded-[6px] bg-[#1E293B]/80 text-[#94A3B8]"
    : resolved.isMission
    ? "border border-[#262B33] rounded-[4px] bg-[#191F27] text-[#9AA4B2]"
    : resolved.isGenZ
    ? "border-2 border-[#111118] rounded-[12px] bg-white text-[#111118] shadow-[3px_3px_0px_#111118]"
    : resolved.isDark
    ? "border-white/15 bg-white/5 text-slate-200"
    : "border-slate-200 bg-slate-50/80 text-slate-700";

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col h-full">
      {/* Header with Device Toggle */}
      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
              Live Preview
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
              See how your form will look with current settings.
            </p>
          </div>
        </div>

        {/* Device Switcher */}
        <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl gap-0.5">
          <button
            type="button"
            aria-label="Desktop preview"
            onClick={() => setDevice("desktop")}
            className={cn(
              "p-1.5 rounded-lg transition-all",
              device === "desktop"
                ? "bg-violet-600 text-white shadow-xs"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            )}
          >
            <Monitor className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            aria-label="Mobile preview"
            onClick={() => setDevice("mobile")}
            className={cn(
              "p-1.5 rounded-lg transition-all",
              device === "mobile"
                ? "bg-violet-600 text-white shadow-xs"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            )}
          >
            <Smartphone className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Live Preview Canvas Surface */}
      <div
        data-formly-theme={
          resolved.isVintage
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
          "w-full flex-1 min-h-[560px] max-h-[720px] overflow-y-auto p-4 sm:p-6 transition-all duration-300 scrollbar-thin",
          resolved.isCartoon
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
        <div
          className={cn(
            "transition-all duration-300 space-y-4",
            device === "mobile"
              ? "max-w-[320px] mx-auto p-3 bg-slate-950/20 rounded-3xl border-2 border-slate-700/40 shadow-xl"
              : "w-full max-w-md mx-auto"
          )}
        >
          {/* Progress Indicator (Reactive to showProgressIndicator) */}
          {settings.showProgressIndicator && (
            <div
              className={cn(
                "p-3 rounded-xl border backdrop-blur-md space-y-1.5 animate-in fade-in duration-200",
                cardSurfaceClass
              )}
            >
              <div className="flex items-center justify-between text-[11px] font-bold opacity-80">
                <span>Progress</span>
                <span>0 of {previewQuestions.length} (0%)</span>
              </div>
              <div className="w-full h-1.5 bg-slate-200/80 dark:bg-slate-700/80 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full w-1/4 transition-all"
                  style={{ backgroundColor: resolved.accentColor }}
                />
              </div>
            </div>
          )}

          {/* Form Header Card */}
          <div
            className={cn(
              "border transition-all duration-200 relative overflow-hidden",
              resolved.isVintage ? "rounded-none shadow-[8px_8px_0px_#2A2623]" : "rounded-2xl",
              cardSurfaceClass,
              resolved.headerPaddingClass,
              resolved.headerAlignment === "center" ? "text-center" : "text-left"
            )}
          >
            {resolved.isVintage && <VintageSplitAccentBar />}
            {resolved.isTechGreen && (
              <>
                <TechGreenTopBar />
                <TechGreenPortalLabel className="mb-2.5 pt-1" />
              </>
            )}
            {resolved.isCouture && (
              <CouturePortalLabel className="mb-2.5 justify-center" />
            )}
            {resolved.isOrbital && (
              <>
                <OrbitalTopBar />
                <OrbitalPortalLabel className="mb-2.5 pt-1" />
              </>
            )}
            {resolved.isMission && (
              <>
                <MissionTopRule />
                <MissionPortalLabel className="mb-2.5 pt-1" />
              </>
            )}
            {resolved.isCartoon && (
              <div
                className={cn(
                  "flex items-center gap-2 mb-2.5",
                  resolved.headerAlignment === "center" ? "justify-center" : "justify-start"
                )}
              >
                <div className="w-8 h-8 rounded-xl border-[1.5px] border-neutral-900 bg-[#FFFDF8] flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_#171717]">
                  <CartoonMascot className="w-7 h-7" />
                </div>
              </div>
            )}
            <h1
              className={cn(
                "text-lg sm:text-xl font-bold tracking-tight leading-tight",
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
            {definition.description && (
              <p
                className={cn(
                  "text-xs mt-1.5 leading-relaxed",
                  resolved.isVintage ? "text-[#3B3734] border-b border-[#8B857F] pb-2" : "opacity-80",
                  resolved.bodyFontClass
                )}
              >
                {definition.description}
              </p>
            )}

            {/* Accent Highlight Bar */}
            {!resolved.isVintage && !resolved.isCouture && (
              <div
                className={cn(
                  "h-1 w-12 rounded-full mt-3",
                  resolved.headerAlignment === "center" ? "mx-auto" : ""
                )}
                style={{ backgroundColor: resolved.accentColor }}
              />
            )}
            {resolved.isCouture && <CoutureOrnamentDivider className="mt-3" />}
            {resolved.isVintage && (
              <p className="text-[10px] font-medium text-[#C84B50] mt-2">
                * Indicates required question
              </p>
            )}
          </div>

          {/* Questions List */}
          <div className="space-y-3">
            {previewQuestions.map((q, idx) => {
              // Format label with question numbers reactive to showQuestionNumbers
              const displayLabel = settings.showQuestionNumbers
                ? `${idx + 1}. ${q.label}`
                : q.label;

              return (
                <div
                  key={q.id || idx}
                  className={cn(
                    "p-3.5 border transition-all duration-200 space-y-2",
                    resolved.isVintage ? "rounded-none" : "rounded-2xl",
                    cardSurfaceClass
                  )}
                >
                  <label
                    className={cn(
                      "text-xs font-semibold leading-tight block",
                      resolved.headingFontClass
                    )}
                  >
                    <span>{displayLabel}</span>
                    {q.required && (
                      <span className="text-rose-500 ml-1 font-bold">*</span>
                    )}
                  </label>

                  {/* Render based on type */}
                  {q.type === "MULTIPLE_CHOICE" ? (
                    <div className="space-y-1.5 pt-0.5">
                      {(q.options || []).map((opt, oIdx) => (
                        <div
                          key={opt.id || oIdx}
                          className="flex items-center gap-2 text-xs opacity-90 cursor-default"
                        >
                          <div className="w-3.5 h-3.5 rounded-full border border-current/40 flex items-center justify-center shrink-0" />
                          <span className="text-[11px]">{opt.label}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div
                      className={cn(
                        "h-8 w-full rounded-lg border px-2.5 flex items-center text-xs opacity-80",
                        inputSurfaceClass
                      )}
                    >
                      {q.settings?.placeholder || "Your answer"}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Submit Action Button */}
          <div className={cn("pt-2", (resolved.isVintage || resolved.isTechGreen) && "flex items-center gap-2.5")}>
            <button
              type="button"
              disabled
              style={{
                backgroundColor: resolved.isVintage
                  ? "#C84B50"
                  : resolved.isTechGreen
                  ? "#76B900"
                  : resolved.accentColor,
              }}
              className={cn(
                "h-9 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-default",
                resolved.isVintage
                  ? "px-5 text-white rounded-none border border-[#2A2623] shadow-[3px_3px_0px_#2A2623] uppercase tracking-[0.08em] font-bold"
                  : resolved.isTechGreen
                  ? "flex-1 text-black rounded-[2px] uppercase tracking-[0.08em] font-extrabold"
                  : "w-full text-white rounded-xl shadow-sm opacity-95"
              )}
            >
              <span>Submit</span>
            </button>
            {resolved.isVintage && (
              <button
                type="button"
                disabled
                className="h-9 px-4 rounded-none bg-[#E1CEAA] text-[#1A1A1A] border border-[#8B857F] text-xs font-bold uppercase tracking-[0.08em] cursor-default"
              >
                Clear Form
              </button>
            )}
            {resolved.isTechGreen && (
              <button
                type="button"
                disabled
                className="h-9 px-4 rounded-[2px] bg-transparent text-[#A0A0A0] border border-[#2A2A2A] text-xs font-bold uppercase tracking-[0.08em] cursor-default"
              >
                Clear Form
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
