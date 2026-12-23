"use client";

import React, { useState, useRef } from "react";
import {
  BuilderFormDefinition,
  ensureDefinitionBlocks,
} from "../../schemas/builder-definition-schema";
import { resolveThemeTokens } from "@/features/forms/themes/resolver";
import {
  CartoonMascot,
  CartoonHeaderDoodle,
  CartoonBroadcastBar,
  CartoonBroadcastLabel,
  CARTOON_DOT_PATTERN_CLASS,
  CARTOON_BROADCAST_INPUT_CLASS,
} from "@/features/forms/themes/components/cartoon-motif";
import {
  VintageBannerIllustration,
  VintageHighlightedTitle,
  VintageSplitAccentBar,
} from "@/features/forms/themes/components/vintage-motif";
import {
  TechGreenTopBar,
  TechGreenCircuitAccent,
  TechGreenPortalLabel,
  TECH_GREEN_CANVAS_CLASS,
  TECH_GREEN_INPUT_CLASS,
} from "@/features/forms/themes/components/tech-green-motif";
import {
  CouturePortalLabel,
  CoutureOrnamentDivider,
  COUTURE_CANVAS_CLASS,
  COUTURE_INPUT_CLASS,
} from "@/features/forms/themes/components/couture-motif";
import {
  OrbitalTopBar,
  OrbitalRingAccent,
  OrbitalPortalLabel,
  ORBITAL_CANVAS_CLASS,
  ORBITAL_INPUT_CLASS,
} from "@/features/forms/themes/components/orbital-motif";
import {
  MissionTopRule,
  MissionPortalLabel,
  MISSION_CANVAS_CLASS,
  MISSION_INPUT_CLASS,
} from "@/features/forms/themes/components/mission-motif";
import {
  GenZStickerBadge,
  GENZ_CANVAS_CLASS,
  GENZ_INPUT_CLASS,
} from "@/features/forms/themes/components/genz-motif";
import { PreviewDisplayOptions } from "./preview-options-types";
import { RenderedImageBlock } from "../image-block/rendered-image-block";
import { FormCoverBanner } from "../cover-image/form-cover-banner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Check,
  Star,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  AlertCircle,
  Mail,
  Phone,
  MoreVertical,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface RespondentFormCanvasProps {
  definition: BuilderFormDefinition;
  displayOptions: PreviewDisplayOptions;
  isStandalone?: boolean;
  formId?: string;
}

export function RespondentFormCanvas({
  definition,
  displayOptions,
  isStandalone = false,
  formId,
}: RespondentFormCanvasProps) {
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const questionInputRefs = useRef<Record<string, HTMLElement | null>>({});

  const resolved = resolveThemeTokens(definition.themeKey, definition.themeOverrides);
  const questions = definition.questions || [];
  const totalQuestions = questions.length;

  // Derive answered count
  const answeredCount = questions.filter((q) => {
    const val = answers[q.id];
    if (val === undefined || val === null || val === "") return false;
    if (Array.isArray(val) && val.length === 0) return false;
    return true;
  }).length;

  const progressPercentage =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const handleUpdateAnswer = (questionId: string, value: any) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
    if (errors[questionId]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      if (index < totalQuestions - 1) {
        e.preventDefault();
        const nextQ = questions[index + 1];
        if (nextQ && questionInputRefs.current[nextQ.id]) {
          questionInputRefs.current[nextQ.id]?.focus();
        }
      }
    }
  };

  const handleClearForm = () => {
    setAnswers({});
    setErrors({});
    setIsSubmitted(false);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const newErrors: Record<string, string> = {};

    questions.forEach((q) => {
      const val = answers[q.id];
      const hasValue =
        val !== undefined &&
        val !== null &&
        val !== "" &&
        (!Array.isArray(val) || val.length > 0);

      if (q.required && !hasValue) {
        newErrors[q.id] = "This question is required.";
      } else if (hasValue && typeof val === "string") {
        if (q.settings?.minLength && val.length < q.settings.minLength) {
          newErrors[q.id] =
            q.settings.customErrorMessage ||
            `Minimum ${q.settings.minLength} characters required.`;
        } else if (q.settings?.maxLength && val.length > q.settings.maxLength) {
          newErrors[q.id] =
            q.settings.customErrorMessage ||
            `Maximum ${q.settings.maxLength} characters allowed.`;
        } else if (q.settings?.pattern) {
          try {
            const regex = new RegExp(q.settings.pattern);
            if (!regex.test(val)) {
              newErrors[q.id] =
                q.settings.customErrorMessage || "Invalid format.";
            }
          } catch {
            // ignore invalid regex
          }
        }
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Focus first error field
      const firstInvalidId = Object.keys(newErrors)[0];
      if (firstInvalidId && questionInputRefs.current[firstInvalidId]) {
        questionInputRefs.current[firstInvalidId]?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        questionInputRefs.current[firstInvalidId]?.focus();
      }
      return;
    }

    setErrors({});
    setIsSubmitted(true);
  };

  // Ensure card background has sufficient contrast in both dark and light modes
  const isNothing = resolved.isNothing;
  const isCartoon = resolved.isCartoon;
  const isVintage = resolved.isVintage;
  const isTechGreen = resolved.isTechGreen;
  const isCouture = resolved.isCouture;
  const isOrbital = resolved.isOrbital;
  const isMission = resolved.isMission;
  const isGenZ = resolved.isGenZ;
  const cardSurfaceClass = isNothing
    ? "bg-white text-neutral-950 border border-neutral-900 rounded-2xl shadow-none"
    : isCartoon || isVintage || isTechGreen || isCouture || isOrbital || isMission || isGenZ
      ? resolved.cardClass
      : resolved.isDark
        ? "bg-slate-900/95 text-white border-white/10 rounded-3xl"
        : "bg-white text-slate-900 border-slate-200/80 shadow-sm rounded-3xl";

  const cartoonInputClass = CARTOON_BROADCAST_INPUT_CLASS;
  const vintageInputClass =
    "bg-white border border-[#2A2623] rounded-none shadow-[3px_3px_0px_#2A2623] focus-visible:border-[#6F9CD0] focus-visible:shadow-[4px_4px_0px_#6F9CD0] focus-visible:ring-0 text-[#1A1A1A] placeholder:text-[#8B857F]";

  return (
    <div
      data-formly-theme={
        isCartoon
          ? "cartoon-broadcast"
          : isVintage
            ? "retro-90s-vintage"
            : isTechGreen
              ? "tech-green-dark"
              : isCouture
                ? "atelier-couture-dark"
                : isOrbital
                  ? "deep-space-orbital"
                  : isMission
                    ? "deep-space-mission"
                    : isGenZ
                      ? "genz-streetwear"
                      : undefined
      }
      style={resolved.backgroundStyle}
      className={cn(
        "w-full min-h-full py-6 px-4 sm:px-6 md:px-8 transition-colors duration-300 relative overflow-hidden",
        isNothing
          ? "bg-[#FAFAFA] [background-image:radial-gradient(rgba(0,0,0,0.12)_1px,transparent_1px)] [background-size:18px_18px] text-neutral-950"
          : isCartoon
            ? resolved.backgroundMode === "solid"
              ? "bg-[#101426] text-[#111318]"
              : CARTOON_DOT_PATTERN_CLASS
            : isVintage
              ? "bg-[#DFCCA8] text-[#1A1A1A]"
              : isTechGreen
                ? TECH_GREEN_CANVAS_CLASS
                : isCouture
                  ? COUTURE_CANVAS_CLASS
                  : isOrbital
                    ? ORBITAL_CANVAS_CLASS
                    : isMission
                      ? MISSION_CANVAS_CLASS
                      : isGenZ
                        ? GENZ_CANVAS_CLASS
                        : resolved.backgroundClass
                  ? `bg-gradient-to-br ${resolved.backgroundClass}`
                  : "",
        resolved.isDark ? "text-white" : "text-slate-900"
      )}
    >
      {/* Cartoon Subtle Edge Halftone & Playful Geometric Accents (desktop/tablet) */}
      {isCartoon && (
        <>
          <div
            className="absolute top-6 left-6 pointer-events-none select-none hidden lg:flex flex-col items-center gap-2 z-0 opacity-80"
            aria-hidden="true"
          >
            <div className="w-3.5 h-3.5 rounded-full bg-[#DC2626] border-2 border-neutral-900" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#FBBF24] border-[1.5px] border-neutral-900" />
            <div className="w-8 h-8 [background-image:radial-gradient(rgba(23,23,23,0.22)_1.2px,transparent_1.2px)] [background-size:6px_6px]" />
          </div>
          <div
            className="absolute bottom-6 right-6 pointer-events-none select-none hidden lg:flex items-end gap-2 z-0 opacity-80"
            aria-hidden="true"
          >
            <div className="w-10 h-10 [background-image:radial-gradient(rgba(23,23,23,0.2)_1.2px,transparent_1.2px)] [background-size:6px_6px]" />
            <div className="w-12 h-12 rounded-tl-full bg-[#FBBF24]/85 border-t-2 border-l-2 border-neutral-900" />
          </div>
        </>
      )}
      {/* Nothing Bauhaus Decorative Elements (visible on desktop/tablet) */}
      {isNothing && (
        <>
          {/* Top-Left Axis & Red Circle */}
          <div
            className="absolute top-6 left-6 lg:top-8 lg:left-8 pointer-events-none select-none hidden md:flex flex-col items-center gap-2.5 z-0"
            aria-hidden="true"
          >
            <div className="w-px h-16 bg-neutral-900" />
            <div className="w-2.5 h-2.5 rounded-full border border-neutral-900 bg-white" />
            <div className="w-3.5 h-3.5 rounded-full bg-red-600 shadow-xs" />
            <div className="w-px h-14 bg-neutral-900" />
          </div>

          {/* Bottom-Left Bauhaus Block & Dot Matrix */}
          <div
            className="absolute bottom-6 left-6 lg:bottom-8 lg:left-8 pointer-events-none select-none hidden md:block z-0"
            aria-hidden="true"
          >
            <div className="relative">
              <div className="w-24 h-24 border-l border-b border-neutral-900 relative">
                <div className="absolute bottom-0 left-0 w-18 h-18 bg-neutral-950 rounded-tr-full overflow-hidden p-2 text-white">
                  <div className="w-full h-full [background-image:radial-gradient(rgba(255,255,255,0.45)_1px,transparent_1px)] [background-size:5px_5px]" />
                </div>
                <div className="absolute -top-3 left-0 w-12 h-6 [background-image:radial-gradient(rgba(0,0,0,0.3)_1px,transparent_1px)] [background-size:5px_5px]" />
              </div>
            </div>
          </div>

          {/* Top-Right Minimal Tech Metadata & Arc */}
          <div
            className="absolute top-6 right-6 lg:top-8 lg:right-8 pointer-events-none select-none hidden md:block text-right z-0"
            aria-hidden="true"
          >
            <div className="font-mono text-[10px] tracking-[0.25em] text-neutral-800 font-bold uppercase space-y-0.5">
              <div>FORM</div>
              <div className="flex items-center justify-end gap-1">
                <span>01</span>
                <span className="text-red-600 font-bold">—</span>
              </div>
            </div>
            <div className="relative mt-2 w-28 h-28">
              <div className="w-28 h-28 rounded-full border border-neutral-900/80 -mr-6" />
              <div className="absolute top-6 left-2 w-3.5 h-3.5 rounded-full bg-red-600" />
              <div className="absolute bottom-2 right-2 w-10 h-10 [background-image:radial-gradient(rgba(0,0,0,0.3)_1px,transparent_1px)] [background-size:5px_5px]" />
            </div>
          </div>
        </>
      )}

      <div className="w-full max-w-2xl mx-auto space-y-5 relative z-10">
        {/* Submitted Simulation Notice Card */}
        {isSubmitted ? (
          <div
            className={cn(
              "p-8 sm:p-10 border text-center space-y-4 animate-in zoom-in-95 duration-200",
              isVintage ? "rounded-none shadow-[8px_8px_0px_#2A2623] relative overflow-hidden" : "rounded-3xl shadow-xl",
              cardSurfaceClass
            )}
          >
            {isVintage && <VintageSplitAccentBar />}
            {isCartoon ? (
              <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center border-2 border-neutral-900 bg-[#FFFDF8] shadow-[2px_2px_0px_0px_#171717]">
                <CartoonMascot variant="happy" className="w-12 h-12" />
              </div>
            ) : (
              <div
                className={cn(
                  "w-14 h-14 mx-auto flex items-center justify-center",
                  isVintage ? "rounded-none border border-[#2A2623] shadow-[3px_3px_0px_#2A2623] bg-[#6F9CD0] text-white" : "rounded-2xl shadow-sm"
                )}
                style={
                  isVintage
                    ? undefined
                    : {
                        backgroundColor: isNothing ? "#DC262615" : `${resolved.accentColor}18`,
                        color: isNothing ? "#DC2626" : resolved.accentColor,
                      }
                }
              >
                <CheckCircle2 className="w-8 h-8" />
              </div>
            )}

            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight">
                {definition.settings?.confirmationTitle || "Thank you!"}
              </h2>
              <p className="text-sm opacity-80 max-w-md mx-auto leading-relaxed">
                {definition.settings?.confirmationMessage ||
                  "Your response has been submitted successfully."}
              </p>
            </div>

            <div className="pt-2 pb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-violet-100 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300">
                <Sparkles className="w-3.5 h-3.5" />
                Preview Mode — No response was stored in the database.
              </span>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleClearForm}
                className="gap-2 rounded-xl text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Test Another Response</span>
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Vintage Editorial Print Banner (when no custom cover image is set) */}
            {isVintage && !definition.coverImage && (
              <VintageBannerIllustration title="RETRO 90s SURVEY" subtitle="VINTAGE WEB SURVEY" />
            )}

            {/* Form Header Card */}
            <div
              className={cn(
                "border transition-all duration-200 relative overflow-hidden",
                isVintage && "shadow-[8px_8px_0px_#2A2623] rounded-none",
                cardSurfaceClass,
                !definition.coverImage && resolved.headerPaddingClass,
                !definition.coverImage && (resolved.headerAlignment === "center" ? "text-center" : "text-left")
              )}
            >
              {/* Cartoon Broadcast Cyan / Yellow Striped Bar */}
              {isCartoon && <CartoonBroadcastBar />}

              {/* Vintage Split Red / Blue Top Accent Bar */}
              {isVintage && <VintageSplitAccentBar />}

              {/* Tech Green Dark Top Accent Bar & Circuit Traces */}
              {isTechGreen && (
                <>
                  <TechGreenTopBar />
                  <TechGreenCircuitAccent className="w-64 h-32 absolute top-0 right-0 opacity-85 z-0" />
                </>
              )}
              {isOrbital && (
                <>
                  <OrbitalTopBar />
                  <OrbitalRingAccent className="w-60 h-32 absolute top-0 right-0 opacity-90 z-0" />
                </>
              )}
              {isMission && <MissionTopRule />}

              {/* Nothing Corner Red Dot Accent */}
              {isNothing && (
                <span
                  className="w-3.5 h-3.5 rounded-full bg-red-600 absolute -top-1.5 -right-1.5 md:right-8 md:-top-1.5 z-20 shadow-xs"
                  aria-hidden="true"
                />
              )}

              {/* Cover Banner or Decorative illustration */}
              {definition.coverImage ? (
                <FormCoverBanner
                  coverImage={definition.coverImage}
                  imageUrl={
                    formId
                      ? `/api/v1/forms/${formId}/assets/${definition.coverImage.assetId}`
                      : `/api/v1/assets/${definition.coverImage.assetId}`
                  }
                  isNothingTheme={isNothing}
                  isCartoonTheme={isCartoon}
                  isVintageTheme={isVintage}
                  isTechGreenTheme={isTechGreen}
                  isCoutureTheme={isCouture}
                  isOrbitalTheme={isOrbital}
                  isMissionTheme={isMission}
                />
              ) : isCartoon ? (
                <CartoonHeaderDoodle className="w-36 h-28 sm:w-44 sm:h-32 absolute top-1 right-1 opacity-75 z-0" />
              ) : !isNothing && !isVintage && !isTechGreen && !isCouture && !isOrbital && !isMission ? (
                <div
                  className="absolute top-0 right-0 w-48 sm:w-64 h-full pointer-events-none opacity-30 sm:opacity-50 select-none overflow-hidden"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 200 160"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-full object-cover object-right-top"
                  >
                    <circle cx="160" cy="50" r="70" fill={resolved.accentColor} fillOpacity="0.2" />
                    <path
                      d="M110 90 C130 60, 170 70, 190 100 C210 130, 160 160, 130 150 Z"
                      fill={resolved.accentColor}
                      fillOpacity="0.15"
                    />
                    <rect
                      x="120"
                      y="75"
                      width="60"
                      height="18"
                      rx="6"
                      fill={resolved.accentColor}
                      fillOpacity="0.4"
                      transform="rotate(-8 120 75)"
                    />
                    <rect
                      x="115"
                      y="95"
                      width="65"
                      height="18"
                      rx="6"
                      fill={resolved.accentColor}
                      fillOpacity="0.3"
                      transform="rotate(4 115 95)"
                    />
                  </svg>
                </div>
              ) : null}

              {/* Header Title & Details Content */}
              <div
                className={cn(
                  "relative z-10",
                  definition.coverImage ? resolved.headerPaddingClass : "",
                  resolved.headerAlignment === "center" ? "text-center" : "text-left"
                )}
              >
                {/* Header Icon Badge (hidden on Vintage & Tech Green for clean editorial/console headers) */}
                {isCartoon && (
                  <div className="flex items-center gap-2 mb-3 pt-2">
                    <CartoonBroadcastLabel />
                  </div>
                )}
                {isTechGreen && (
                  <TechGreenPortalLabel className="mb-3 pt-1" />
                )}
                {isCouture && (
                  <CouturePortalLabel className="mb-3 justify-center" />
                )}
                {isOrbital && (
                  <OrbitalPortalLabel className="mb-3 pt-1" />
                )}
                {isMission && (
                  <MissionPortalLabel className="mb-3 pt-1" />
                )}
                {isGenZ && (
                  <div className="mb-3">
                    <GenZStickerBadge />
                  </div>
                )}
                {!isVintage && !isTechGreen && !isCouture && !isOrbital && !isMission && !isGenZ && (
                  <div
                    className={cn(
                      "rounded-2xl flex items-center justify-center mb-4 relative z-10",
                      isCartoon
                        ? "w-12 h-12 border-2 border-neutral-900 bg-[#FFFDF8] shadow-[2px_2px_0px_0px_#171717]"
                        : isNothing
                          ? "w-11 h-11 border border-neutral-200 bg-white text-neutral-950 shadow-xs"
                          : "w-11 h-11 shadow-xs",
                      resolved.headerAlignment === "center" ? "mx-auto" : ""
                    )}
                    style={
                      isNothing || isCartoon
                        ? undefined
                        : {
                          backgroundColor: `${resolved.accentColor}18`,
                          color: resolved.accentColor,
                        }
                    }
                  >
                    {isNothing && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-red-600 absolute -top-0.5 -right-0.5"
                        aria-hidden="true"
                      />
                    )}
                    {isCartoon ? (
                      <CartoonMascot className="w-10 h-10" />
                    ) : (
                      <GraduationCap className="w-6 h-6" />
                    )}
                  </div>
                )}

                {/* Title & Description */}
                <div
                  className={cn(
                    "relative z-10",
                    isVintage ? "max-w-full pt-1" : "max-w-lg",
                    isCartoon && !definition.coverImage && resolved.headerAlignment === "left" && "sm:pr-28",
                    resolved.headerAlignment === "center" ? "mx-auto" : ""
                  )}
                >
                  <h1
                    className={cn(
                      "text-2xl sm:text-3xl font-extrabold tracking-tight mb-2",
                      resolved.headingFontClass
                    )}
                  >
                    {isVintage ? (
                      <VintageHighlightedTitle title={definition.title || "Untitled form"} />
                    ) : (
                      definition.title || "Untitled form"
                    )}
                  </h1>
                  {definition.description && (
                    <p
                      className={cn(
                        "text-xs sm:text-sm leading-relaxed",
                        isVintage
                          ? "text-[#3B3734] border-b border-[#8B857F] pb-3 mb-3"
                          : "opacity-80",
                        resolved.bodyFontClass
                      )}
                    >
                      {definition.description}
                    </p>
                  )}
                  {isVintage && (
                    <p className="text-xs font-medium text-[#C84B50]">
                      * Indicates required question
                    </p>
                  )}
                  {isCartoon && (
                  <div className="flex items-center gap-2 mb-3 pt-2">
                    <CartoonBroadcastLabel />
                  </div>
                )}
                {isTechGreen && (
                    <div className="pt-2">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-[0.08em] text-[#76B900] border border-[#76B900]/45 bg-[#1E1E1E] px-2.5 py-0.5 rounded-[2px]">
                        Formly Developer Program
                      </span>
                    </div>
                  )}
                  {isCouture && <CoutureOrnamentDivider className="mt-4" />}
                </div>
              </div>
            </div>

            {/* Progress Indicator Bar (if enabled in displayOptions) */}
            {displayOptions.showProgressIndicator && totalQuestions > 0 && (
              isNothing ? (
                <div className="bg-white rounded-xl border border-neutral-900 px-4 py-3 shadow-none space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="font-mono text-[10px] tracking-[0.25em] font-bold text-neutral-900 uppercase">
                      P R O G R E S S
                    </span>
                    <span className="font-mono text-xs font-semibold text-neutral-800 flex items-center gap-2">
                      <span>
                        {answeredCount} of {totalQuestions} &nbsp;({progressPercentage}%)
                      </span>
                      <span className="w-1.5 h-1.5 rounded-full bg-red-600" aria-hidden="true" />
                      <span className="w-1.5 h-1.5 rounded-full bg-neutral-900" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="w-full h-2 bg-neutral-200 rounded-full overflow-hidden mt-1.5">
                    <div
                      className="h-full rounded-full transition-all duration-300 bg-red-600"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </div>
              ) : isCartoon ? (
                <div className="bg-white rounded-2xl border-2 border-neutral-900 px-4 py-3 shadow-[2px_2px_0px_0px_#171717] space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-neutral-950">
                    <span className="text-[11px] uppercase tracking-wider">Progress</span>
                    <span className="flex items-center gap-1.5">
                      <span>
                        {answeredCount} of {totalQuestions} ({progressPercentage}%)
                      </span>
                      <span
                        className="w-2 h-2 rounded-full border border-neutral-900"
                        style={{ backgroundColor: resolved.accentColor }}
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-neutral-200/80 border border-neutral-900/40 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${progressPercentage}%`,
                        backgroundColor: resolved.accentColor,
                      }}
                    />
                  </div>
                </div>
              ) : isVintage ? (
                <div className="bg-[#FCF6F0] rounded-none border border-[#8B857F] px-4 py-3 shadow-[6px_6px_0px_#2A2623] space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-[#1A1A1A]">
                    <span className="text-[11px] uppercase tracking-[0.08em]">Progress</span>
                    <span>
                      {answeredCount} of {totalQuestions} ({progressPercentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#E1CEAA] border border-[#2A2623] rounded-none overflow-hidden">
                    <div
                      className="h-full rounded-none transition-all duration-300 bg-[#6F9CD0]"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </div>
              ) : isTechGreen ? (
                <div className="bg-[#141414] rounded-[2px] border border-[#2A2A2A] px-4 py-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span className="text-[11px] uppercase tracking-[0.08em] text-[#A0A0A0]">Progress</span>
                    <span>
                      {answeredCount} of {totalQuestions} ({progressPercentage}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#1E1E1E] rounded-[1px] overflow-hidden">
                    <div
                      className="h-full transition-all duration-300 bg-[#76B900]"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div
                  className={cn(
                    "backdrop-blur-md px-4 py-3 rounded-2xl border shadow-xs space-y-1.5 transition-all",
                    cardSurfaceClass
                  )}
                >
                  <div className="flex items-center justify-between text-xs font-semibold opacity-85">
                    <span className="text-[11px] uppercase tracking-wider font-bold">
                      Progress
                    </span>
                    <span>
                      {answeredCount} of {totalQuestions} &nbsp;({progressPercentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${progressPercentage}%`,
                        backgroundColor: resolved.accentColor,
                      }}
                    />
                  </div>
                </div>
              )
            )}

            {/* Single-Page Content Blocks & Questions List */}
            <div className="space-y-4">
              {(() => {
                const blocks = ensureDefinitionBlocks(definition);
                let questionCounter = 0;
                return blocks.map((block) => {
                  if (block.kind === "image") {
                    const assetUrl = formId
                      ? `/api/v1/forms/${formId}/assets/${block.assetId}`
                      : `/api/v1/assets/${block.assetId}`;
                    return (
                      <RenderedImageBlock
                        key={block.id}
                        block={block}
                        imageUrl={assetUrl}
                      />
                    );
                  }

                  const question = block.question;
                  const index = questionCounter++;
                  const isInvalid = Boolean(errors[question.id]);
                  const answerVal = answers[question.id];

                  return (
                    <div
                      key={question.id}
                      className={cn(
                        "border transition-all p-5 sm:p-7 space-y-4",
                        isVintage ? "rounded-none" : "rounded-3xl",
                        cardSurfaceClass,
                        isInvalid ? "border-rose-500/80 ring-2 ring-rose-500/20" : ""
                      )}
                    >
                      {/* Question Header */}
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 flex-1 min-w-0">
                          {displayOptions.showQuestionNumbers && (
                            isVintage ? (
                              <span className="text-sm sm:text-base font-extrabold text-[#1A1A1A] shrink-0">
                                {index + 1}.
                              </span>
                            ) : (
                              <span
                                className={cn(
                                  "w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5",
                                  isCartoon && "border-[1.5px] border-neutral-900"
                                )}
                                style={{
                                  backgroundColor: isNothing ? "#DC2626" : resolved.accentColor,
                                }}
                              >
                                {index + 1}
                              </span>
                            )
                          )}
                          <div className="flex-1 min-w-0">
                            <h2
                              className={cn(
                                "text-sm sm:text-base font-bold",
                                resolved.headingFontClass
                              )}
                            >
                              {question.label}
                              {question.required && displayOptions.showRequiredIndicator && (
                                <span className="text-red-600 font-bold ml-1" title="Required">
                                  *
                                </span>
                              )}
                            </h2>
                            {question.description && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                {question.description}
                              </p>
                            )}
                          </div>
                        </div>
                        {isNothing && (
                          <MoreVertical className="w-4 h-4 text-neutral-400 shrink-0 mt-1" />
                        )}
                      </div>

                      {/* Question Input */}
                      <div className={cn(displayOptions.showQuestionNumbers ? "pl-0 sm:pl-8.5" : "")}>
                        {question.type === "SHORT_TEXT" && (
                          <Input
                            ref={(el) => {
                              questionInputRefs.current[question.id] = el;
                            }}
                            type="text"
                            placeholder={
                              question.settings?.placeholder || (isNothing ? "Short answer text" : "Enter your full name")
                            }
                            value={answerVal || ""}
                            onChange={(e) => handleUpdateAnswer(question.id, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, index)}
                            className={cn(
                              "h-11 text-sm focus-visible:ring-2",
                              isVintage ? "rounded-none" : "rounded-xl",
                              isNothing
                                ? "bg-white border-neutral-300 focus-visible:border-neutral-900 focus-visible:ring-neutral-900 text-neutral-900 placeholder:text-neutral-400"
                                : isCartoon
                                  ? cartoonInputClass
                                  : isVintage
                                    ? vintageInputClass
                                    : isTechGreen
                                      ? TECH_GREEN_INPUT_CLASS
                                      : isCouture
                                        ? COUTURE_INPUT_CLASS
                                        : isOrbital
                                          ? ORBITAL_INPUT_CLASS
                                          : isMission
                                            ? MISSION_INPUT_CLASS
                                            : isGenZ
                                              ? GENZ_INPUT_CLASS
                                              : "bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
                            )}
                          />
                        )}

                        {question.type === "LONG_TEXT" && (
                          <Textarea
                            ref={(el) => {
                              questionInputRefs.current[question.id] = el;
                            }}
                            rows={3}
                            placeholder={
                              question.settings?.placeholder || (isNothing ? "Long answer text" : "Type your comments here...")
                            }
                            value={answerVal || ""}
                            onChange={(e) => handleUpdateAnswer(question.id, e.target.value)}
                            className={cn(
                              "text-sm resize-none focus-visible:ring-2",
                              isVintage ? "rounded-none" : "rounded-xl",
                              isNothing
                                ? "bg-white border-neutral-300 focus-visible:border-neutral-900 focus-visible:ring-neutral-900 text-neutral-900 placeholder:text-neutral-400"
                                : isCartoon
                                  ? cartoonInputClass
                                  : isVintage
                                    ? vintageInputClass
                                    : isTechGreen
                                      ? TECH_GREEN_INPUT_CLASS
                                      : isCouture
                                        ? COUTURE_INPUT_CLASS
                                        : isOrbital
                                          ? ORBITAL_INPUT_CLASS
                                          : isMission
                                            ? MISSION_INPUT_CLASS
                                            : isGenZ
                                              ? GENZ_INPUT_CLASS
                                              : "bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
                            )}
                          />
                        )}

                        {question.type === "EMAIL" && (
                          <div className="relative">
                            <Input
                              ref={(el) => {
                                questionInputRefs.current[question.id] = el;
                              }}
                              type="email"
                              placeholder="yourname@example.com"
                              value={answerVal || ""}
                              onChange={(e) => handleUpdateAnswer(question.id, e.target.value)}
                              onKeyDown={(e) => handleKeyDown(e, index)}
                              className={cn(
                                "h-11 pl-10 text-sm focus-visible:ring-2",
                                isVintage ? "rounded-none" : "rounded-xl",
                                isNothing
                                  ? "bg-white border-neutral-300 focus-visible:border-neutral-900 focus-visible:ring-neutral-900 text-neutral-900 placeholder:text-neutral-400"
                                  : isCartoon
                                    ? cartoonInputClass
                                    : isVintage
                                      ? vintageInputClass
                                      : isTechGreen
                                        ? TECH_GREEN_INPUT_CLASS
                                        : isCouture
                                          ? COUTURE_INPUT_CLASS
                                          : isOrbital
                                            ? ORBITAL_INPUT_CLASS
                                            : isMission
                                              ? MISSION_INPUT_CLASS
                                              : isGenZ
                                                ? GENZ_INPUT_CLASS
                                                : "bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
                              )}
                            />
                            <Mail className={cn("w-4 h-4 absolute left-3.5 top-3.5 pointer-events-none", isCartoon ? "text-neutral-600" : "text-slate-400")} />
                          </div>
                        )}

                        {question.type === "PHONE" && (
                          <div className="relative">
                            <Input
                              ref={(el) => {
                                questionInputRefs.current[question.id] = el;
                              }}
                              type="tel"
                              placeholder="+1 (555) 000-0000"
                              value={answerVal || ""}
                              onChange={(e) => handleUpdateAnswer(question.id, e.target.value)}
                              onKeyDown={(e) => handleKeyDown(e, index)}
                              className={cn(
                                "h-11 pl-10 text-sm focus-visible:ring-2",
                                isVintage ? "rounded-none" : "rounded-xl",
                                isNothing
                                  ? "bg-white border-neutral-300 focus-visible:border-neutral-900 focus-visible:ring-neutral-900 text-neutral-900 placeholder:text-neutral-400"
                                  : isCartoon
                                    ? cartoonInputClass
                                    : isVintage
                                      ? vintageInputClass
                                      : isTechGreen
                                        ? TECH_GREEN_INPUT_CLASS
                                        : isCouture
                                          ? COUTURE_INPUT_CLASS
                                          : isOrbital
                                            ? ORBITAL_INPUT_CLASS
                                            : isMission
                                              ? MISSION_INPUT_CLASS
                                              : isGenZ
                                                ? GENZ_INPUT_CLASS
                                                : "bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
                              )}
                            />
                            <Phone className={cn("w-4 h-4 absolute left-3.5 top-3.5 pointer-events-none", isCartoon ? "text-neutral-600" : "text-slate-400")} />
                          </div>
                        )}

                        {question.type === "NUMBER" && (
                          <Input
                            ref={(el) => {
                              questionInputRefs.current[question.id] = el;
                            }}
                            type="number"
                            placeholder="Enter a number..."
                            value={answerVal ?? ""}
                            onChange={(e) => handleUpdateAnswer(question.id, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, index)}
                            className={cn(
                              "h-11 text-sm focus-visible:ring-2",
                              isVintage ? "rounded-none" : "rounded-xl",
                              isNothing
                                ? "bg-white border-neutral-300 focus-visible:border-neutral-900 focus-visible:ring-neutral-900 text-neutral-900 placeholder:text-neutral-400"
                                : isCartoon
                                  ? cartoonInputClass
                                  : isVintage
                                    ? vintageInputClass
                                    : isTechGreen
                                      ? TECH_GREEN_INPUT_CLASS
                                      : isCouture
                                        ? COUTURE_INPUT_CLASS
                                        : isOrbital
                                          ? ORBITAL_INPUT_CLASS
                                          : isMission
                                            ? MISSION_INPUT_CLASS
                                            : isGenZ
                                              ? GENZ_INPUT_CLASS
                                              : "bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
                            )}
                          />
                        )}

                        {question.type === "DATE" && (
                          <Input
                            ref={(el) => {
                              questionInputRefs.current[question.id] = el;
                            }}
                            type="date"
                            value={answerVal || ""}
                            onChange={(e) => handleUpdateAnswer(question.id, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, index)}
                            className={cn(
                              "h-11 text-sm focus-visible:ring-2",
                              isVintage ? "rounded-none" : "rounded-xl",
                              isNothing
                                ? "bg-white border-neutral-300 focus-visible:border-neutral-900 focus-visible:ring-neutral-900 text-neutral-900 placeholder:text-neutral-400"
                                : isCartoon
                                  ? cartoonInputClass
                                  : isVintage
                                    ? vintageInputClass
                                    : isTechGreen
                                      ? TECH_GREEN_INPUT_CLASS
                                      : isCouture
                                        ? COUTURE_INPUT_CLASS
                                        : isOrbital
                                          ? ORBITAL_INPUT_CLASS
                                          : isMission
                                            ? MISSION_INPUT_CLASS
                                            : isGenZ
                                              ? GENZ_INPUT_CLASS
                                              : "bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
                            )}
                          />
                        )}

                        {question.type === "MULTIPLE_CHOICE" && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {(question.options || []).map((opt) => {
                              const isChecked = answerVal === opt.value;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  aria-pressed={isChecked}
                                  onClick={() => handleUpdateAnswer(question.id, opt.value)}
                                  className={cn(
                                    "w-full text-left px-4 py-2.5 border text-xs sm:text-sm font-medium flex items-center justify-between transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
                                    isVintage ? "rounded-none" : "rounded-xl",
                                    isNothing
                                      ? isChecked
                                        ? "border-neutral-900 bg-neutral-50 text-neutral-950 font-bold"
                                        : "border-neutral-300 bg-white text-neutral-800 hover:border-neutral-900"
                                      : isCartoon
                                        ? isChecked
                                          ? "border-2 border-[#111318] bg-[#FFF2B2] text-[#111318] font-bold shadow-[3px_3px_0px_#111318] rounded-[8px] focus-visible:ring-[#00AEEF]"
                                          : "border-2 border-[#111318] bg-white text-[#111318] hover:bg-[#FFF2B2]/60 rounded-[8px] focus-visible:ring-[#00AEEF]"
                                        : isVintage
                                          ? isChecked
                                            ? "border-[#2A2623] bg-[#E1CEAA]/45 text-[#1A1A1A] font-bold shadow-[2px_2px_0px_#2A2623] focus-visible:ring-[#6F9CD0]"
                                            : "border-[#8B857F]/70 bg-transparent text-[#1A1A1A] hover:border-[#2A2623] hover:bg-[#E1CEAA]/30 focus-visible:ring-[#6F9CD0]"
                                          : isTechGreen
                                            ? isChecked
                                              ? "border-[#76B900] bg-[#76B900]/12 text-white font-semibold rounded-[2px] focus-visible:ring-[#76B900]"
                                              : "border-[#2A2A2A] bg-[#1E1E1E] text-[#A0A0A0] hover:border-[#76B900]/60 hover:text-white rounded-[2px]"
                                            : isCouture
                                              ? isChecked
                                                ? "border-[#C8B28A] bg-[#C8B28A]/10 text-[#F7F0EA] font-medium rounded-[2px] focus-visible:ring-[#C8B28A]"
                                                : "border-[#3D362C] bg-[#191817]/60 text-[#B8ACA0] hover:border-[#C8B28A]/60 hover:text-[#F7F0EA] rounded-[2px]"
                                              : isOrbital
                                                ? isChecked
                                                  ? "border-[#38BDF8] bg-[#38BDF8]/12 text-[#F8FAFC] font-medium rounded-[6px] focus-visible:ring-[#38BDF8]"
                                                  : "border-slate-400/20 bg-[#1E293B]/60 text-[#94A3B8] hover:border-[#38BDF8]/60 hover:text-[#F8FAFC] rounded-[6px]"
                                                : isMission
                                                  ? isChecked
                                                    ? "border-[#C8A96E] bg-[#E03C31]/12 text-[#F8FAFC] font-semibold rounded-[4px] focus-visible:ring-[#C8A96E]"
                                                    : "border-[#262B33] bg-[#191F27] text-[#9AA4B2] hover:border-[#C8A96E]/60 hover:text-[#F8FAFC] rounded-[4px]"
                                                  : isChecked
                                            ? "border-violet-600 bg-violet-50/70 dark:bg-violet-950/40 text-violet-950 dark:text-violet-200 font-bold"
                                            : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300"
                                  )}
                                >
                                  <div className="flex items-center gap-2.5">
                                    <div
                                      className={cn(
                                        "w-4 h-4 border flex items-center justify-center transition-colors shrink-0",
                                        isVintage ? "rounded-none" : "rounded-full",
                                        isNothing
                                          ? isChecked
                                            ? "border-neutral-900 bg-neutral-900"
                                            : "border-neutral-400"
                                          : isCartoon
                                            ? isChecked
                                              ? "border-2 border-neutral-950"
                                              : "border-2 border-neutral-900/70 bg-white"
                                            : isVintage
                                              ? isChecked
                                                ? "border-[#2A2623] bg-[#6F9CD0] text-white"
                                                : "border-[#2A2623] bg-white"
                                              : isTechGreen
                                                ? isChecked
                                                  ? "border-[#76B900] bg-[#76B900] text-black"
                                                  : "border-[#4A4A4A] bg-[#141414]"
                                                : isChecked
                                                ? "border-violet-600 bg-violet-600"
                                                : "border-slate-300 dark:border-slate-600"
                                      )}
                                      style={
                                        isCartoon && isChecked
                                          ? { backgroundColor: resolved.accentColor }
                                          : undefined
                                      }
                                    >
                                      {isChecked && (
                                        isVintage ? (
                                          <span className="text-[10px] font-black text-white leading-none">✕</span>
                                        ) : (
                                          <div
                                            className={cn(
                                              "w-1.5 h-1.5 rounded-full",
                                              isNothing ? "bg-red-600" : "bg-white"
                                            )}
                                          />
                                        )
                                      )}
                                    </div>
                                    <span>{opt.label}</span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {question.type === "CHECKBOX" && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {(question.options || []).map((opt) => {
                              const arr = Array.isArray(answerVal) ? (answerVal as string[]) : [];
                              const isChecked = arr.includes(opt.value);
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  aria-pressed={isChecked}
                                  onClick={() => {
                                    const next = isChecked
                                      ? arr.filter((x) => x !== opt.value)
                                      : [...arr, opt.value];
                                    handleUpdateAnswer(question.id, next);
                                  }}
                                  className={cn(
                                    "w-full text-left px-4 py-2.5 border text-xs sm:text-sm font-medium flex items-center justify-between transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
                                    isVintage ? "rounded-none" : "rounded-xl",
                                    isNothing
                                      ? isChecked
                                        ? "border-neutral-900 bg-neutral-50 text-neutral-950 font-bold"
                                        : "border-neutral-300 bg-white text-neutral-800 hover:border-neutral-900"
                                      : isCartoon
                                        ? isChecked
                                          ? "border-2 border-[#111318] bg-[#FFF2B2] text-[#111318] font-bold shadow-[3px_3px_0px_#111318] rounded-[8px] focus-visible:ring-[#00AEEF]"
                                          : "border-2 border-[#111318] bg-white text-[#111318] hover:bg-[#FFF2B2]/60 rounded-[8px] focus-visible:ring-[#00AEEF]"
                                        : isVintage
                                          ? isChecked
                                            ? "border-[#2A2623] bg-[#E1CEAA]/45 text-[#1A1A1A] font-bold shadow-[2px_2px_0px_#2A2623] focus-visible:ring-[#6F9CD0]"
                                            : "border-[#8B857F]/70 bg-transparent text-[#1A1A1A] hover:border-[#2A2623] hover:bg-[#E1CEAA]/30 focus-visible:ring-[#6F9CD0]"
                                          : isTechGreen
                                            ? isChecked
                                              ? "border-[#76B900] bg-[#76B900]/12 text-white font-semibold rounded-[2px] focus-visible:ring-[#76B900]"
                                              : "border-[#2A2A2A] bg-[#1E1E1E] text-[#A0A0A0] hover:border-[#76B900]/60 hover:text-white rounded-[2px]"
                                            : isCouture
                                              ? isChecked
                                                ? "border-[#C8B28A] bg-[#C8B28A]/10 text-[#F7F0EA] font-medium rounded-[2px] focus-visible:ring-[#C8B28A]"
                                                : "border-[#3D362C] bg-[#191817]/60 text-[#B8ACA0] hover:border-[#C8B28A]/60 hover:text-[#F7F0EA] rounded-[2px]"
                                              : isOrbital
                                                ? isChecked
                                                  ? "border-[#38BDF8] bg-[#38BDF8]/12 text-[#F8FAFC] font-medium rounded-[6px] focus-visible:ring-[#38BDF8]"
                                                  : "border-slate-400/20 bg-[#1E293B]/60 text-[#94A3B8] hover:border-[#38BDF8]/60 hover:text-[#F8FAFC] rounded-[6px]"
                                                : isMission
                                                  ? isChecked
                                                    ? "border-[#C8A96E] bg-[#E03C31]/12 text-[#F8FAFC] font-semibold rounded-[4px] focus-visible:ring-[#C8A96E]"
                                                    : "border-[#262B33] bg-[#191F27] text-[#9AA4B2] hover:border-[#C8A96E]/60 hover:text-[#F8FAFC] rounded-[4px]"
                                                  : isChecked
                                            ? "border-violet-600 bg-violet-50/70 dark:bg-violet-950/40 text-violet-950 dark:text-violet-200 font-bold"
                                            : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300"
                                  )}
                                >
                                  <span>{opt.label}</span>
                                  <div
                                      className={cn(
                                        "w-4 h-4 border flex items-center justify-center transition-colors shrink-0",
                                        isVintage ? "rounded-none" : "rounded-md",
                                        isNothing
                                          ? isChecked
                                            ? "bg-neutral-900 border-neutral-900 text-white"
                                            : "border-neutral-400"
                                          : isCartoon
                                            ? isChecked
                                              ? "border-2 border-neutral-950 text-white"
                                              : "border-2 border-neutral-900/70 bg-white"
                                            : isVintage
                                              ? isChecked
                                                ? "border-[#2A2623] bg-[#6F9CD0] text-white"
                                                : "border-[#2A2623] bg-white"
                                              : isTechGreen
                                                ? isChecked
                                                  ? "border-[#76B900] bg-[#76B900] text-black"
                                                  : "border-[#4A4A4A] bg-[#141414]"
                                                : isChecked
                                                ? "bg-violet-600 border-violet-600 text-white"
                                                : "border-slate-300 dark:border-slate-600"
                                      )}
                                      style={
                                        isCartoon && isChecked
                                          ? { backgroundColor: resolved.accentColor }
                                          : undefined
                                      }
                                    >
                                      {isChecked && (
                                        isVintage ? (
                                          <span className="text-[10px] font-black text-white leading-none">✕</span>
                                        ) : (
                                          <Check className="w-3 h-3 stroke-[3]" />
                                        )
                                      )}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {question.type === "DROPDOWN" && (
                          <select
                            value={answerVal || ""}
                            onChange={(e) => handleUpdateAnswer(question.id, e.target.value)}
                            className={cn(
                              "w-full h-11 px-3.5 border text-xs sm:text-sm focus:outline-none cursor-pointer focus-visible:ring-2",
                              isVintage ? "rounded-none" : "rounded-xl",
                              isNothing
                                ? "bg-white border-neutral-300 text-neutral-900"
                                : isCartoon
                                  ? "bg-[#FFFDF8] border-2 border-neutral-900/80 text-neutral-950 focus-visible:border-neutral-950 focus-visible:ring-neutral-950"
                                  : isVintage
                                    ? vintageInputClass
                                    : isTechGreen
                                      ? TECH_GREEN_INPUT_CLASS
                                      : "bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                            )}
                          >
                            <option value="">Select an option...</option>
                            {(question.options || []).map((opt) => (
                              <option key={opt.id} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        )}

                        {question.type === "RATING" && (
                          <div className="flex items-center gap-2 py-2">
                            {[1, 2, 3, 4, 5].map((starVal) => {
                              const current = Number(answerVal) || 0;
                              const active = starVal <= current;
                              return (
                                <button
                                  key={starVal}
                                  type="button"
                                  aria-label={`Rate ${starVal} out of 5`}
                                  aria-pressed={active}
                                  onClick={() => handleUpdateAnswer(question.id, starVal)}
                                  className={cn(
                                    "p-2.5 rounded-xl transition-all cursor-pointer hover:scale-110 focus-visible:outline-none focus-visible:ring-2",
                                    active
                                      ? isNothing
                                        ? "text-red-600 bg-red-50"
                                        : isCartoon
                                          ? "text-amber-500 bg-amber-100 border-2 border-neutral-900 shadow-[1.5px_1.5px_0px_0px_#171717]"
                                          : "text-amber-500 bg-amber-50 dark:bg-amber-950/40"
                                      : isCartoon
                                        ? "text-neutral-400 border-2 border-transparent hover:border-neutral-900/50 hover:text-amber-500"
                                        : "text-slate-300 dark:text-slate-600 hover:text-amber-400"
                                  )}
                                >
                                  <Star
                                    className={cn(
                                      "w-6 h-6",
                                      active
                                        ? isNothing
                                          ? "fill-red-600 text-red-600"
                                          : isCartoon
                                            ? "fill-amber-400 text-neutral-900"
                                            : "fill-amber-400 text-amber-400"
                                        : ""
                                    )}
                                  />
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* Inline Error Message */}
                        {isInvalid && (
                          <p className="text-xs font-semibold text-rose-500 flex items-center gap-1.5 mt-2 animate-in fade-in">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>{errors[question.id]}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>

            {/* Bottom Form Actions */}
            <div className={cn("pt-3 pb-6 flex items-center gap-3", isVintage ? "justify-start" : "justify-between")}>
              {isVintage ? (
                <>
                  <Button
                    type="button"
                    onClick={() => handleSubmit()}
                    className="h-10 px-6 bg-[#C84B50] hover:bg-[#b53f44] text-white border border-[#2A2623] rounded-none shadow-[3px_3px_0px_#2A2623] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#2A2623] text-xs font-bold uppercase tracking-[0.08em] transition-all"
                  >
                    Submit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClearForm}
                    className="h-10 px-5 border border-[#8B857F] bg-[#E1CEAA] hover:bg-[#d6c096] text-[#1A1A1A] rounded-none text-xs font-bold uppercase tracking-[0.08em] shadow-none transition-all"
                  >
                    Clear Form
                  </Button>
                </>
              ) : isTechGreen ? (
                <>
                  <Button
                    type="button"
                    onClick={() => handleSubmit()}
                    className="h-11 flex-1 bg-[#76B900] hover:bg-[#8AD800] text-black border-0 rounded-[2px] hover:shadow-[0_0_16px_rgba(118,185,0,0.35)] text-xs font-extrabold uppercase tracking-[0.08em] transition-all"
                  >
                    Submit Application
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClearForm}
                    className="h-11 flex-1 border border-[#2A2A2A] bg-transparent hover:border-white text-[#A0A0A0] hover:text-white rounded-[2px] text-xs font-bold uppercase tracking-[0.08em] shadow-none transition-all"
                  >
                    Clear Form
                  </Button>
                </>
              ) : isCouture ? (
                <>
                  <Button
                    type="button"
                    onClick={() => handleSubmit()}
                    className="h-11 flex-1 bg-[#F7F0EA] hover:bg-white text-[#0D0D0D] border border-[#F7F0EA] hover:border-[#C8B28A] rounded-[2px] text-[11px] font-bold uppercase tracking-[0.14em] transition-all"
                  >
                    Request Appointment
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClearForm}
                    className="h-11 px-6 border border-transparent hover:border-[#3D362C] bg-transparent text-[#B8ACA0] hover:text-[#F7F0EA] rounded-[2px] text-[11px] font-semibold uppercase tracking-[0.14em] shadow-none transition-all"
                  >
                    Cancel
                  </Button>
                </>
              ) : isOrbital ? (
                <>
                  <Button
                    type="button"
                    onClick={() => handleSubmit()}
                    className="h-11 flex-1 bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#030712] border-0 rounded-[6px] font-mono text-xs font-bold uppercase tracking-[0.1em] hover:shadow-[0_0_18px_rgba(56,189,248,0.3)] transition-all"
                  >
                    Transmit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClearForm}
                    className="h-11 px-6 border border-slate-400/20 bg-transparent hover:border-[#A78BFA] text-[#94A3B8] hover:text-[#F8FAFC] rounded-[6px] font-mono text-xs font-semibold uppercase tracking-[0.1em] shadow-none transition-all"
                  >
                    Clear
                  </Button>
                </>
              ) : isMission ? (
                <>
                  <Button
                    type="button"
                    onClick={() => handleSubmit()}
                    className="h-11 flex-1 bg-[#E03C31] hover:bg-[#F04A3F] text-white border-0 rounded-[4px] text-xs font-bold uppercase tracking-[0.12em] hover:shadow-[0_0_18px_rgba(224,60,49,0.35)] transition-all"
                  >
                    Launch Submission
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClearForm}
                    className="h-11 px-6 border border-[#262B33] bg-transparent hover:border-[#C8A96E] text-[#9AA4B2] hover:text-[#F8FAFC] rounded-[4px] text-xs font-bold uppercase tracking-[0.12em] shadow-none transition-all"
                  >
                    Clear
                  </Button>
                </>
              ) : isGenZ ? (
                <>
                  <Button
                    type="button"
                    onClick={() => handleSubmit()}
                    className="h-11 flex-1 bg-[#111118] text-white border-2 border-[#111118] rounded-[12px] shadow-[4px_4px_0px_#A88BFA] hover:shadow-[5px_5px_0px_#FF85C0] active:translate-x-[2px] active:translate-y-[2px] text-xs font-extrabold uppercase tracking-[0.08em] transition-all"
                  >
                    Send Drop
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClearForm}
                    className="h-11 px-6 border-2 border-[#111118] bg-white text-[#111118] rounded-[12px] shadow-[3px_3px_0px_#111118] text-xs font-extrabold uppercase tracking-[0.08em] transition-all"
                  >
                    Clear
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClearForm}
                    className={cn(
                      "h-11 px-5 rounded-xl text-xs font-bold transition-all",
                      isNothing
                        ? "border-neutral-900 bg-white text-neutral-900 hover:bg-neutral-100 shadow-none"
                        : isCartoon
                          ? "border-2 border-neutral-900 bg-white text-neutral-950 hover:bg-neutral-100 shadow-[2px_2px_0px_0px_#171717] focus-visible:ring-neutral-950"
                          : "rounded-2xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    )}
                  >
                    Clear Form
                  </Button>

                  <Button
                    type="button"
                    onClick={() => handleSubmit()}
                    style={isNothing ? undefined : { backgroundColor: resolved.accentColor }}
                    className={cn(
                      "h-11 px-8 text-white font-bold text-sm transition-all active:scale-98 relative",
                      isNothing
                        ? "bg-neutral-950 hover:bg-neutral-800 rounded-xl shadow-none flex items-center gap-2"
                        : isCartoon
                          ? "rounded-xl border-2 border-neutral-950 shadow-[3px_3px_0px_0px_#171717] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#171717] focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 flex items-center gap-2"
                          : "rounded-2xl shadow-md hover:opacity-90"
                    )}
                  >
                    <span>Submit</span>
                    {isNothing && (
                      <>
                        <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                        <span
                          className="w-2.5 h-2.5 rounded-full bg-red-600 absolute -top-1 -right-1 shadow-xs"
                          aria-hidden="true"
                        />
                      </>
                    )}
                    {isCartoon && <ArrowRight className="w-4 h-4 stroke-[2.5]" />}
                  </Button>
                </>
              )}
            </div>

            {/* Nothing / Cartoon Footer */}
            {isNothing && (
              <footer
                className="w-full max-w-2xl mx-auto pt-6 pb-2 border-t border-neutral-300/80 flex items-center justify-between text-[9px] sm:text-[10px] font-mono tracking-[0.25em] text-neutral-500 uppercase select-none"
                aria-hidden="true"
              >
                <div className="flex items-center gap-1.5">
                  <span>BUILT WITH FORMLY</span>
                  <span className="text-red-600 font-bold">—</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span>SIMPLE FORMS FOR A BRIGHTER TOMORROW</span>
                  <span className="text-red-600 font-bold">—</span>
                </div>
              </footer>
            )}
            {isCartoon && (
              <footer
                className="w-full max-w-2xl mx-auto pt-5 pb-2 border-t-2 border-neutral-900/15 flex items-center justify-between text-[10px] font-semibold tracking-wider text-neutral-500 uppercase select-none"
                aria-hidden="true"
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-[2px] bg-[#FFD400] border border-[#111318]" />
                  <span>Built with Formly // Toon Channel</span>
                </div>
                <span className="text-[#00AEEF] font-bold">Broadcast</span>
              </footer>
            )}
            {isVintage && (
              <footer
                className="w-full max-w-2xl mx-auto pt-5 pb-2 border-t border-[#8B857F] flex items-center justify-between text-[10px] font-bold tracking-[0.08em] text-[#3B3734] uppercase select-none"
                aria-hidden="true"
              >
                <span>Formly · Retro 90s Vintage</span>
                <span>Est. 1995</span>
              </footer>
            )}
            {isTechGreen && (
              <footer
                className="w-full max-w-2xl mx-auto pt-5 pb-2 border-t border-[#2A2A2A] flex items-center justify-center text-[10px] font-semibold tracking-[0.08em] text-[#A0A0A0] uppercase select-none"
                aria-hidden="true"
              >
                <span>Powered by Formly · Tech Green Theme</span>
              </footer>
            )}
            {isCouture && (
              <footer
                className="w-full max-w-2xl mx-auto pt-5 pb-2 border-t border-[#3D362C] flex items-center justify-center text-[10px] font-semibold tracking-[0.14em] text-[#B8ACA0] uppercase select-none"
                aria-hidden="true"
              >
                <span>Powered by Formly · Atelier Couture</span>
              </footer>
            )}
            {isOrbital && (
              <footer
                className="w-full max-w-2xl mx-auto pt-5 pb-2 border-t border-slate-400/15 flex items-center justify-center text-[10px] font-mono font-semibold tracking-[0.12em] text-[#94A3B8] uppercase select-none"
                aria-hidden="true"
              >
                <span>Formly · Deep Space Orbital</span>
              </footer>
            )}
            {isMission && (
              <footer
                className="w-full max-w-2xl mx-auto pt-5 pb-2 border-t border-[#262B33] flex items-center justify-center text-[10px] font-bold tracking-[0.12em] text-[#9AA4B2] uppercase select-none"
                aria-hidden="true"
              >
                <span>Formly · Deep Space Mission</span>
              </footer>
            )}
            {isGenZ && (
              <footer
                className="w-full max-w-2xl mx-auto pt-5 pb-2 border-t-2 border-[#111118] flex items-center justify-center text-[10px] font-extrabold tracking-[0.08em] text-[#111118] uppercase select-none"
                aria-hidden="true"
              >
                <span>Formly // Drop Club</span>
              </footer>
            )}
          </>
        )}
      </div>
    </div>
  );
}
