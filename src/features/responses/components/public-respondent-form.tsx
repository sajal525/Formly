"use client";

import React, { useState, useEffect, useRef } from "react";
import { PublicFormDTO } from "../server/public-form-service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Check,
  ArrowRight,
  ArrowLeft,
  Star,
  Sparkles,
  CheckCircle2,
  Lock,
  AlertCircle,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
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
import {
  ensureDefinitionBlocks,
  BuilderImageBlock,
} from "@/features/builder/schemas/builder-definition-schema";
import { RenderedImageBlock } from "@/features/builder/components/image-block/rendered-image-block";
import { FormCoverBanner } from "@/features/builder/components/cover-image/form-cover-banner";

interface PublicRespondentFormProps {
  form: PublicFormDTO;
}

export function PublicRespondentForm({ form }: PublicRespondentFormProps) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Password unlock state
  const [enteredPassword, setEnteredPassword] = useState("");
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);

  // Submission metadata state
  const [submissionResult, setSubmissionResult] = useState<{
    confirmationType?: string;
    confirmationTitle?: string;
    confirmationMessage?: string;
    customPageTitle?: string;
    customPageDescription?: string;
    redirectUrl?: string;
    allowMultipleSubmissions?: boolean;
  } | null>(null);
  const [redirectCountdown, setRedirectCountdown] = useState<number | null>(null);

  const questions = form.definition.questions || [];
  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex];
  const blocks = ensureDefinitionBlocks(form.definition);

  // Find image blocks that are positioned with the current question
  const currentStepImages = (() => {
    if (!currentQuestion) return [];
    const qIndexInBlocks = blocks.findIndex(
      (b) => b.kind === "question" && (b.id === currentQuestion.id || (b as any).question?.id === currentQuestion.id)
    );
    if (qIndexInBlocks === -1) return [];

    const imgs: BuilderImageBlock[] = [];
    for (let i = qIndexInBlocks - 1; i >= 0; i--) {
      if (blocks[i].kind === "image") {
        imgs.unshift(blocks[i] as BuilderImageBlock);
      } else {
        break;
      }
    }

    // If this is the last question, also include any trailing images
    if (currentIndex === totalQuestions - 1) {
      for (let i = qIndexInBlocks + 1; i < blocks.length; i++) {
        if (blocks[i].kind === "image") {
          imgs.push(blocks[i] as BuilderImageBlock);
        } else {
          break;
        }
      }
    }

    return imgs;
  })();

  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const hasInteractedRef = useRef(false);
  const hasReachedLastRef = useRef(false);

  // Initialize session on mount (only if not password protected or closed)
  useEffect(() => {
    if (form.isPasswordProtected || form.isClosed || form.hasAlreadySubmitted) return;

    let isMounted = true;
    async function initSession() {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const sourceKey = urlParams.get("src") || undefined;

        const res = await fetch(`/api/public/forms/${form.id}/start`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sourceKey }),
        });
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.sessionId) {
            setSessionId(data.sessionId);
          }
        }
      } catch (err) {
        console.error("Failed to start session:", err);
      }
    }
    initSession();
    return () => {
      isMounted = false;
    };
  }, [form.id, form.isPasswordProtected, form.isClosed, form.hasAlreadySubmitted]);

  // Check milestone when currentIndex changes (e.g. reached last question)
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
    setValidationError(null);

    if (sessionId && currentIndex === totalQuestions - 1 && !hasReachedLastRef.current) {
      hasReachedLastRef.current = true;
      fetch(`/api/public/forms/${form.id}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          milestone: "REACHED_LAST_QUESTION",
        }),
      }).catch(() => { });
    }
  }, [currentIndex, sessionId, totalQuestions, form.id]);

  const handleNext = () => {
    if (!currentQuestion) return;

    const val = answers[currentQuestion.id];
    const hasValue =
      val !== undefined &&
      val !== null &&
      val !== "" &&
      (!Array.isArray(val) || val.length > 0);

    if (currentQuestion.required && !hasValue) {
      setValidationError("This question requires an answer.");
      return;
    }

    if (hasValue && typeof val === "string") {
      if (
        currentQuestion.settings?.minLength &&
        val.length < currentQuestion.settings.minLength
      ) {
        setValidationError(
          currentQuestion.settings.customErrorMessage ||
          `Minimum ${currentQuestion.settings.minLength} characters required.`
        );
        return;
      }
      if (
        currentQuestion.settings?.maxLength &&
        val.length > currentQuestion.settings.maxLength
      ) {
        setValidationError(
          currentQuestion.settings.customErrorMessage ||
          `Maximum ${currentQuestion.settings.maxLength} characters allowed.`
        );
        return;
      }
      if (currentQuestion.settings?.pattern) {
        try {
          const regex = new RegExp(currentQuestion.settings.pattern);
          if (!regex.test(val)) {
            setValidationError(
              currentQuestion.settings.customErrorMessage || "Invalid format."
            );
            return;
          }
        } catch {
          // ignore invalid pattern
        }
      }
    }

    setValidationError(null);
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setValidationError(null);
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      if (currentQuestion?.type !== "LONG_TEXT") {
        e.preventDefault();
        handleNext();
      }
    }
  };

  const updateAnswer = (val: any) => {
    setValidationError(null);
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: val,
    }));

    if (sessionId && !hasInteractedRef.current) {
      hasInteractedRef.current = true;
      fetch(`/api/public/forms/${form.id}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          milestone: "FIRST_INTERACTION",
        }),
      }).catch(() => { });
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setValidationError(null);
    try {
      const res = await fetch(`/api/public/forms/${form.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionId || undefined,
          answers,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setValidationError(data.error || "Failed to submit response.");
        setIsSubmitting(false);
        return;
      }

      setSubmissionResult({
        confirmationType: data.confirmationType,
        confirmationTitle: data.confirmationTitle,
        confirmationMessage: data.confirmationMessage,
        customPageTitle: data.customPageTitle,
        customPageDescription: data.customPageDescription,
        redirectUrl: data.redirectUrl,
        allowMultipleSubmissions: data.allowMultipleSubmissions,
      });

      setIsSubmitted(true);

      // Handle redirect confirmation type
      if (data.confirmationType === "redirect" && data.redirectUrl) {
        setRedirectCountdown(3);
        const timer = setInterval(() => {
          setRedirectCountdown((prev) => {
            if (prev !== null && prev <= 1) {
              clearInterval(timer);
              window.location.href = data.redirectUrl;
              return 0;
            }
            return prev !== null ? prev - 1 : null;
          });
        }, 1000);
      }
    } catch {
      setValidationError("A network error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enteredPassword.trim()) return;

    setIsUnlocking(true);
    setUnlockError(null);

    try {
      const res = await fetch(`/api/public/forms/${form.id}/verify-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: enteredPassword.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setUnlockError(data.error || "Incorrect password. Please try again.");
        setIsUnlocking(false);
        return;
      }

      window.location.reload();
    } catch {
      setUnlockError("Failed to verify password. Please try again.");
      setIsUnlocking(false);
    }
  };

  const progressPercentage =
    totalQuestions > 0 ? Math.round(((currentIndex + 1) / totalQuestions) * 100) : 100;

  // Resolve dynamic theme tokens (supports all 12 presets and overrides)
  const resolved = resolveThemeTokens(
    form.themeKey || (form.definition as any)?.themeKey,
    (form.definition as any)?.themeOverrides
  );
  const accentColor = resolved.accentColor;
  const getThemeGradient = () => resolved.backgroundClass;
  const isCartoon = resolved.isCartoon;
  const isVintage = resolved.isVintage;
  const isTechGreen = resolved.isTechGreen;
  const isCouture = resolved.isCouture;
  const isOrbital = resolved.isOrbital;
  const isMission = resolved.isMission;
  const isGenZ = resolved.isGenZ;
  const cartoonPageBg = isCartoon
    ? resolved.backgroundMode === "solid"
      ? "bg-[#101426] text-[#111318]"
      : CARTOON_DOT_PATTERN_CLASS
    : "";
  const cartoonCardClass = resolved.cardClass;
  const cartoonInputClass = CARTOON_BROADCAST_INPUT_CLASS;
  const vintageInputClass =
    "bg-white border border-[#2A2623] rounded-none shadow-[3px_3px_0px_#2A2623] text-[#1A1A1A] placeholder:text-[#8B857F] focus-visible:border-[#6F9CD0] focus-visible:shadow-[4px_4px_0px_#6F9CD0] focus-visible:ring-0";

  const showProgress = form.definition.settings?.showProgressIndicator !== false;
  const showNumbers = form.definition.settings?.showQuestionNumbers !== false;
  const oneQuestionPerPage = Boolean(form.definition.settings?.oneQuestionPerPage);

  const isQuestionAnswered = (qId: string): boolean => {
    const val = answers[qId];
    if (val === undefined || val === null) return false;
    if (typeof val === "string") return val.trim().length > 0;
    if (Array.isArray(val)) return val.length > 0;
    if (typeof val === "object") return Object.keys(val).length > 0;
    return true;
  };

  const handleSinglePageSubmit = async () => {
    const nextErrors: Record<string, string> = {};
    for (const q of questions) {
      if (q.required && !isQuestionAnswered(q.id)) {
        nextErrors[q.id] = "This question is required.";
        continue;
      }
      const val = answers[q.id];
      if (typeof val === "string" && val.trim().length > 0) {
        if (q.settings?.minLength && val.length < q.settings.minLength) {
          nextErrors[q.id] =
            q.settings.customErrorMessage ||
            `Minimum ${q.settings.minLength} characters required.`;
        } else if (q.settings?.maxLength && val.length > q.settings.maxLength) {
          nextErrors[q.id] =
            q.settings.customErrorMessage ||
            `Maximum ${q.settings.maxLength} characters allowed.`;
        } else if (q.settings?.pattern) {
          try {
            if (!new RegExp(q.settings.pattern).test(val)) {
              nextErrors[q.id] = q.settings.customErrorMessage || "Invalid format.";
            }
          } catch {
            // ignore invalid regex
          }
        }
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      const firstId = questions.find((q) => nextErrors[q.id])?.id;
      if (firstId) {
        document.getElementById(`public-q-${firstId}`)?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      return;
    }

    setFieldErrors({});
    await handleSubmit();
  };

  // 1. Password Protection View
  if (form.isPasswordProtected) {
    return (
      <div
        style={resolved.backgroundStyle}
        className={cn(
          "min-h-screen w-full flex flex-col items-center justify-center p-6 transition-colors duration-500",
          isCartoon ? cartoonPageBg : `bg-gradient-to-br ${getThemeGradient()}`
        )}
      >
        <div
          className={cn(
            "w-full max-w-md p-8 sm:p-10 text-center animate-in fade-in zoom-in-95 duration-200",
            isCartoon
              ? cartoonCardClass
              : "bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-2xl"
          )}
        >
          <div
            className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-sm"
            style={{ backgroundColor: `${accentColor}15`, color: accentColor }}
          >
            <Lock className="w-8 h-8" />
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
            {form.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
            {form.description || "This form is password protected. Enter the password below to access the questions."}
          </p>

          <form onSubmit={handleUnlock} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Access Password
              </label>
              <Input
                type="password"
                placeholder="Enter password..."
                value={enteredPassword}
                onChange={(e) => {
                  setEnteredPassword(e.target.value);
                  setUnlockError(null);
                }}
                className="h-11 rounded-xl"
                autoFocus
              />
            </div>

            {unlockError && (
              <p className="text-xs font-semibold text-rose-500 animate-in fade-in">
                {unlockError}
              </p>
            )}

            <Button
              type="submit"
              disabled={isUnlocking || !enteredPassword.trim()}
              style={{ backgroundColor: accentColor }}
              className="w-full text-white font-bold h-11 rounded-xl shadow-md transition-opacity hover:opacity-95"
            >
              {isUnlocking ? "Verifying..." : "Unlock Form"}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </form>

          <div className="pt-6 mt-6 border-t border-slate-100 dark:border-white/5 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-violet-500" />
            <span>Protected with Formly</span>
          </div>
        </div>
      </div>
    );
  }

  // 2. Closed Form View
  if (form.isClosed) {
    return (
      <div
        style={resolved.backgroundStyle}
        className={cn(
          "min-h-screen w-full flex flex-col items-center justify-center p-6 transition-colors duration-500",
          isCartoon ? cartoonPageBg : `bg-gradient-to-br ${getThemeGradient()}`
        )}
      >
        <div
          className={cn(
            "w-full max-w-md p-8 sm:p-10 text-center animate-in fade-in zoom-in-95 duration-200",
            isCartoon
              ? cartoonCardClass
              : "bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-2xl"
          )}
        >
          <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-6 bg-amber-50 dark:bg-amber-950/40 text-amber-500 shadow-sm">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
            {form.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
            {form.closedMessage || "This form is no longer accepting responses."}
          </p>
          <div className="pt-6 border-t border-slate-100 dark:border-white/5 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-violet-500" />
            <span>Powered by Formly</span>
          </div>
        </div>
      </div>
    );
  }

  // 3. Already Submitted Single Response View
  if (form.hasAlreadySubmitted) {
    return (
      <div
        style={resolved.backgroundStyle}
        className={cn(
          "min-h-screen w-full flex flex-col items-center justify-center p-6 transition-colors duration-500",
          isCartoon ? cartoonPageBg : `bg-gradient-to-br ${getThemeGradient()}`
        )}
      >
        <div
          className={cn(
            "w-full max-w-md p-8 sm:p-10 text-center animate-in fade-in zoom-in-95 duration-200",
            isCartoon
              ? cartoonCardClass
              : "bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-2xl"
          )}
        >
          <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-6 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 shadow-sm">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
            You've already responded
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
            You have already submitted a response to <span className="font-semibold text-slate-800 dark:text-slate-200">{form.title}</span>. Multiple submissions are disabled for this form.
          </p>
          <div className="pt-6 border-t border-slate-100 dark:border-white/5 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-violet-500" />
            <span>Powered by Formly</span>
          </div>
        </div>
      </div>
    );
  }

  // 4. Successful Submission View
  if (isSubmitted) {
    const isRedirect = submissionResult?.confirmationType === "redirect" && submissionResult.redirectUrl;
    const isCustomPage = submissionResult?.confirmationType === "custom_page";

    return (
      <div
        style={resolved.backgroundStyle}
        className={cn(
          "min-h-screen w-full flex flex-col items-center justify-center p-6 transition-colors duration-500",
          isCartoon ? cartoonPageBg : `bg-gradient-to-br ${getThemeGradient()}`
        )}
      >
        <div
          className={cn(
            "w-full max-w-lg p-8 sm:p-10 text-center animate-in fade-in zoom-in-95 duration-300",
            isCartoon
              ? cartoonCardClass
              : "bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xl"
          )}
        >
          {isCartoon ? (
            <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-6 border-2 border-neutral-900 bg-[#FFFDF8] shadow-[2px_2px_0px_0px_#171717]">
              {isRedirect ? (
                <Loader2 className="w-8 h-8 animate-spin text-neutral-950" />
              ) : isVintage ? (
                <footer
                  className="w-full text-center py-3 text-[10px] font-bold tracking-[0.08em] text-[#3B3734] uppercase select-none"
                  aria-hidden="true"
                >
                  <span>Formly · Retro 90s Vintage</span>
                </footer>
              ) : isTechGreen ? (
                <footer
                  className="w-full text-center py-3 text-[10px] font-semibold tracking-[0.08em] text-[#A0A0A0] uppercase select-none"
                  aria-hidden="true"
                >
                  <span>Powered by Formly · Tech Green Theme</span>
                </footer>
              ) : isCouture ? (
                <footer
                  className="w-full text-center py-3 text-[10px] font-semibold tracking-[0.14em] text-[#B8ACA0] uppercase select-none"
                  aria-hidden="true"
                >
                  <span>Powered by Formly · Atelier Couture</span>
                </footer>
              ) : isOrbital ? (
                <footer
                  className="w-full text-center py-3 text-[10px] font-mono font-semibold tracking-[0.12em] text-[#94A3B8] uppercase select-none"
                  aria-hidden="true"
                >
                  <span>Formly · Deep Space Orbital</span>
                </footer>
              ) : isMission ? (
                <footer
                  className="w-full text-center py-3 text-[10px] font-bold tracking-[0.12em] text-[#9AA4B2] uppercase select-none"
                  aria-hidden="true"
                >
                  <span>Formly · Deep Space Mission</span>
                </footer>
              ) : (
                <CartoonMascot variant="happy" className="w-12 h-12" />
              )}
            </div>
          ) : isVintage ? (
            <footer
              className="w-full text-center py-3 text-[10px] font-bold tracking-[0.08em] text-[#3B3734] uppercase select-none"
              aria-hidden="true"
            >
              <span>Formly · Retro 90s Vintage</span>
            </footer>
          ) : isTechGreen ? (
            <footer
              className="w-full text-center py-3 text-[10px] font-semibold tracking-[0.08em] text-[#A0A0A0] uppercase select-none"
              aria-hidden="true"
            >
              <span>Powered by Formly · Tech Green Theme</span>
            </footer>
          ) : isCouture ? (
            <footer
              className="w-full text-center py-3 text-[10px] font-semibold tracking-[0.14em] text-[#B8ACA0] uppercase select-none"
              aria-hidden="true"
            >
              <span>Powered by Formly · Atelier Couture</span>
            </footer>
          ) : isOrbital ? (
            <footer
              className="w-full text-center py-3 text-[10px] font-mono font-semibold tracking-[0.12em] text-[#94A3B8] uppercase select-none"
              aria-hidden="true"
            >
              <span>Formly · Deep Space Orbital</span>
            </footer>
          ) : isMission ? (
            <footer
              className="w-full text-center py-3 text-[10px] font-bold tracking-[0.12em] text-[#9AA4B2] uppercase select-none"
              aria-hidden="true"
            >
              <span>Formly · Deep Space Mission</span>
            </footer>
          ) : (
            <div
              className="w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-6 shadow-sm"
              style={{ backgroundColor: `${accentColor}15`, color: accentColor }}
            >
              {isRedirect ? (
                <Loader2 className="w-10 h-10 animate-spin" />
              ) : isVintage ? (
                <footer
                  className="w-full text-center py-3 text-[10px] font-bold tracking-[0.08em] text-[#3B3734] uppercase select-none"
                  aria-hidden="true"
                >
                  <span>Formly · Retro 90s Vintage</span>
                </footer>
              ) : isTechGreen ? (
                <footer
                  className="w-full text-center py-3 text-[10px] font-semibold tracking-[0.08em] text-[#A0A0A0] uppercase select-none"
                  aria-hidden="true"
                >
                  <span>Powered by Formly · Tech Green Theme</span>
                </footer>
              ) : isCouture ? (
                <footer
                  className="w-full text-center py-3 text-[10px] font-semibold tracking-[0.14em] text-[#B8ACA0] uppercase select-none"
                  aria-hidden="true"
                >
                  <span>Powered by Formly · Atelier Couture</span>
                </footer>
              ) : isOrbital ? (
                <footer
                  className="w-full text-center py-3 text-[10px] font-mono font-semibold tracking-[0.12em] text-[#94A3B8] uppercase select-none"
                  aria-hidden="true"
                >
                  <span>Formly · Deep Space Orbital</span>
                </footer>
              ) : isMission ? (
                <footer
                  className="w-full text-center py-3 text-[10px] font-bold tracking-[0.12em] text-[#9AA4B2] uppercase select-none"
                  aria-hidden="true"
                >
                  <span>Formly · Deep Space Mission</span>
                </footer>
              ) : (
                <CheckCircle2 className="w-10 h-10" />
              )}
            </div>
          )}

          <h2 className={cn("text-2xl font-bold tracking-tight mb-2", isCartoon ? resolved.headingFontClass : "text-slate-900 dark:text-white")}>
            {isCustomPage
              ? submissionResult?.customPageTitle || "Submission Received"
              : isRedirect
                ? "Redirecting..."
                : submissionResult?.confirmationTitle || "Thank you!"}
          </h2>

          <p className={cn("mb-6 text-sm sm:text-base leading-relaxed", isCartoon ? resolved.bodyFontClass : "text-slate-600 dark:text-slate-300")}>
            {isCustomPage
              ? submissionResult?.customPageDescription || "Your submission has been successfully processed."
              : isRedirect
                ? `You will be redirected in ${redirectCountdown ?? 3}s...`
                : submissionResult?.confirmationMessage || (
                  <>
                    Your response for{" "}
                    <span className={cn("font-semibold", isCartoon ? "text-neutral-950" : "text-slate-800 dark:text-slate-100")}>
                      {form.title}
                    </span>{" "}
                    has been securely recorded.
                  </>
                )}
          </p>

          {isRedirect && submissionResult?.redirectUrl && (
            <div className="mb-6">
              <a
                href={submissionResult.redirectUrl}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <span>Click here if not redirected automatically</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {submissionResult?.allowMultipleSubmissions !== false &&
            !form.definition.settings?.limitOneResponse &&
            !isRedirect && (
              <div className="mb-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsSubmitted(false);
                    setCurrentIndex(0);
                    setAnswers({});
                    setSubmissionResult(null);
                  }}
                  className="rounded-xl text-xs font-semibold"
                >
                  Submit another response
                </Button>
              </div>
            )}

          <div className="pt-6 border-t border-slate-100 dark:border-white/5 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Sparkles className="w-4 h-4 text-violet-500" />
            <span>Powered by Formly</span>
          </div>
        </div>
      </div>
    );
  }

  // 5. Empty Questions State
  if (totalQuestions === 0) {
    return (
      <div
        data-formly-theme={resolved.preset.id}
        style={resolved.backgroundStyle}
        className={cn(
          "min-h-screen w-full flex flex-col items-center justify-center p-6 transition-colors duration-500",
          isCartoon ? cartoonPageBg : isVintage ? "bg-[#DFCCA8] text-[#1A1A1A]" : `bg-gradient-to-br ${getThemeGradient()}`
        )}
      >
        <div
          className={cn(
            "w-full max-w-md p-8 text-center relative overflow-hidden",
            isCartoon
              ? cartoonCardClass
              : isVintage
                ? "bg-[#FCF6F0] border border-[#8B857F] rounded-none shadow-[8px_8px_0px_#2A2623]"
                : "bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-white/10 shadow-md"
          )}
        >
          {isCartoon && <CartoonBroadcastBar />}
          {isVintage && <VintageSplitAccentBar />}
          {isCartoon && (
            <div className="w-12 h-12 rounded-2xl mx-auto mb-4 border-2 border-neutral-900 bg-[#FFFDF8] flex items-center justify-center shadow-[2px_2px_0px_0px_#171717]">
              <CartoonMascot className="w-10 h-10" />
            </div>
          )}
          <h2 className={cn("text-xl font-bold mb-2", isCartoon || isVintage ? resolved.headingFontClass : "text-slate-900 dark:text-white")}>
            {isVintage ? <VintageHighlightedTitle title={form.title} /> : form.title}
          </h2>
          <p className={cn("text-sm mb-4", isCartoon || isVintage ? resolved.bodyFontClass : "text-slate-500 dark:text-slate-400")}>
            This form currently has no questions configured.
          </p>
        </div>
      </div>
    );
  }

  // 6A. Single Scrollable Page Mode (Google Forms style — default when oneQuestionPerPage is false)
  if (!oneQuestionPerPage) {
    const answeredCount = questions.filter((q) => isQuestionAnswered(q.id)).length;
    const answeredPercent =
      totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;
    const isQuiz = Boolean(form.definition.settings?.quizMode);
    const showPts = form.definition.settings?.showPointValues !== false;
    const totalPts = questions.reduce((sum, q) => sum + (q.answerKey?.points ?? 0), 0);
    const cardSurfaceCls =
      resolved.isNothing
        ? "bg-white text-neutral-950 border border-neutral-900 rounded-2xl shadow-none"
        : isCartoon || isVintage || isTechGreen || isCouture || isOrbital || isMission || isGenZ
          ? resolved.cardClass
          : resolved.isDark
            ? "bg-slate-900/95 text-white border border-white/10 rounded-2xl shadow-lg"
            : "bg-white text-slate-900 border border-slate-200/80 rounded-2xl shadow-sm";
    const subtleTextCls =
      resolved.isDark && !isCartoon && !isVintage && !isGenZ
        ? "text-slate-300"
        : "text-slate-600";

    return (
      <div
        data-formly-theme={resolved.preset.id}
        style={resolved.backgroundStyle}
        className={cn(
          "min-h-screen w-full py-8 px-4 sm:px-6 transition-colors duration-300",
          resolved.isNothing
            ? "bg-[#FAFAFA] [background-image:radial-gradient(rgba(0,0,0,0.12)_1px,transparent_1px)] [background-size:18px_18px] text-neutral-950"
            : isCartoon
              ? cartoonPageBg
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
                          : `bg-gradient-to-br ${getThemeGradient()}`
        )}
      >
        <div className="max-w-2xl mx-auto space-y-5 pb-12">
          {/* Header pill */}
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-zinc-800 border border-black/10 text-[11px] font-semibold shadow-2xs">
              All questions on one page
            </span>
          </div>

          {/* Form Header Card */}
          <div className={cn("overflow-hidden relative", cardSurfaceCls)}>
            {isCartoon && <CartoonBroadcastBar />}
            {isVintage && <VintageSplitAccentBar />}
            {isTechGreen && <TechGreenTopBar />}
            {isOrbital && <OrbitalTopBar />}
            {isMission && <MissionTopRule />}
            {form.definition.coverImage && (
              <FormCoverBanner
                coverImage={form.definition.coverImage}
                imageUrl={`/api/public/forms/${form.id}/assets/${form.definition.coverImage.assetId}`}
                isNothingTheme={resolved.isNothing}
                isCartoonTheme={isCartoon}
                isVintageTheme={isVintage}
                isTechGreenTheme={isTechGreen}
                isCoutureTheme={isCouture}
                isOrbitalTheme={isOrbital}
                isMissionTheme={isMission}
              />
            )}
            <div className="p-6 sm:p-7 space-y-2">
              {isGenZ && <GenZStickerBadge label="FORMLY // DROP CLUB" />}
              <h1 className={cn("text-2xl sm:text-3xl font-extrabold tracking-tight", resolved.headingFontClass)}>
                {isVintage ? <VintageHighlightedTitle title={form.title} /> : form.title}
              </h1>
              <p className={cn("text-xs font-medium", subtleTextCls)}>
                {totalQuestions} question{totalQuestions === 1 ? "" : "s"}
                {isQuiz && showPts && totalPts > 0 ? ` • ${totalPts} pts` : ""}
              </p>
              {form.description && (
                <p className={cn("text-sm pt-1 leading-relaxed", subtleTextCls)}>
                  {form.description}
                </p>
              )}

              {showProgress && (
                <div className="pt-3 space-y-1.5">
                  <div className={cn("flex items-center justify-between text-[11px] font-semibold", subtleTextCls)}>
                    <span>{answeredCount} of {totalQuestions} answered</span>
                    <span>{answeredPercent}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${answeredPercent}%`,
                        backgroundColor: accentColor,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* All Questions Stacked Vertically */}
          {blocks.map((block, bIdx) => {
            if (block.kind === "image") {
              return (
                <div key={block.id || bIdx} className={cn("overflow-hidden p-3", cardSurfaceCls)}>
                  <RenderedImageBlock
                    block={block as BuilderImageBlock}
                    imageUrl={`/api/public/forms/${form.id}/assets/${(block as BuilderImageBlock).assetId}`}
                  />
                </div>
              );
            }
            const q = block.question;
            const qIdx = questions.findIndex((item) => item.id === q.id);
            const qErr = fieldErrors[q.id];
            const val = answers[q.id];
            const setVal = (nextVal: any) => {
              setAnswers((prev) => ({ ...prev, [q.id]: nextVal }));
              if (fieldErrors[q.id]) {
                setFieldErrors((prev) => {
                  const copy = { ...prev };
                  delete copy[q.id];
                  return copy;
                });
              }
            };
            const qPts = q.answerKey?.points ?? 0;

            return (
              <div
                key={q.id}
                id={`public-q-${q.id}`}
                className={cn(
                  "p-5 sm:p-6 space-y-3.5 transition-colors",
                  cardSurfaceCls,
                  qErr && "ring-2 ring-rose-500/70"
                )}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    {showNumbers && (
                      <span
                        className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full text-white"
                        style={{ backgroundColor: accentColor }}
                      >
                        {String(qIdx + 1).padStart(2, "0")}
                      </span>
                    )}
                    {q.required && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 border border-rose-500/30">
                        Required
                      </span>
                    )}
                    {isQuiz && showPts && qPts > 0 && (
                      <span className={cn("text-[11px] font-semibold", subtleTextCls)}>
                        {qPts} pt{qPts === 1 ? "" : "s"}
                      </span>
                    )}
                  </div>
                  <h2 className="text-base sm:text-lg font-bold leading-snug">
                    {q.label}
                  </h2>
                  {q.description && (
                    <p className={cn("text-xs leading-relaxed", subtleTextCls)}>
                      {q.description}
                    </p>
                  )}
                </div>

                {/* Question Input Controls */}
                {(q.type === "SHORT_TEXT" || q.type === "EMAIL" || q.type === "PHONE" || q.type === "NUMBER" || q.type === "DATE") && (
                  <Input
                    type={
                      q.type === "EMAIL"
                        ? "email"
                        : q.type === "PHONE"
                          ? "tel"
                          : q.type === "NUMBER"
                            ? "number"
                            : q.type === "DATE"
                              ? "date"
                              : "text"
                    }
                    value={typeof val === "string" || typeof val === "number" ? String(val) : ""}
                    onChange={(e) => setVal(e.target.value)}
                    placeholder={q.settings?.placeholder || "Your answer"}
                    className={cn(
                      isCartoon ? cartoonInputClass : isVintage ? vintageInputClass : isTechGreen ? TECH_GREEN_INPUT_CLASS : isCouture ? COUTURE_INPUT_CLASS : isMission ? MISSION_INPUT_CLASS : isGenZ ? GENZ_INPUT_CLASS : ""
                    )}
                  />
                )}

                {q.type === "LONG_TEXT" && (
                  <Textarea
                    rows={3}
                    value={typeof val === "string" ? val : ""}
                    onChange={(e) => setVal(e.target.value)}
                    placeholder={q.settings?.placeholder || "Write your answer..."}
                    className={cn(
                      isCartoon ? cartoonInputClass : isVintage ? vintageInputClass : isTechGreen ? TECH_GREEN_INPUT_CLASS : isCouture ? COUTURE_INPUT_CLASS : isMission ? MISSION_INPUT_CLASS : isGenZ ? GENZ_INPUT_CLASS : ""
                    )}
                  />
                )}

                {q.type === "MULTIPLE_CHOICE" && (
                  <div className="space-y-2">
                    {(q.options || []).map((opt, optIdx) => {
                      const selected = val === opt.id;
                      const letter = String.fromCharCode(65 + optIdx);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setVal(opt.id)}
                          aria-pressed={selected}
                          className={cn(
                            "w-full text-left px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-between gap-3 transition-all cursor-pointer",
                            selected
                              ? "border-[#5B3DF5] bg-[#5B3DF5]/15 ring-1 ring-[#5B3DF5]"
                              : resolved.isDark && !isCartoon && !isVintage && !isGenZ
                                ? "border-white/15 hover:bg-white/5"
                                : "border-black/15 hover:bg-black/[0.03]"
                          )}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className={cn("w-6 h-6 rounded-md text-[11px] font-bold flex items-center justify-center border shrink-0", selected ? "bg-[#5B3DF5] text-white border-[#5B3DF5]" : "border-current/25 opacity-75")}>
                              {letter}
                            </span>
                            <span className="truncate">{opt.label}</span>
                          </span>
                          {selected && <Check className="w-4 h-4 text-[#5B3DF5] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {q.type === "CHECKBOX" && (
                  <div className="space-y-2">
                    {(q.options || []).map((opt) => {
                      const list: string[] = Array.isArray(val) ? val : [];
                      const selected = list.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setVal(selected ? list.filter((id) => id !== opt.id) : [...list, opt.id])
                          }
                          aria-pressed={selected}
                          className={cn(
                            "w-full text-left px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-between gap-3 transition-all cursor-pointer",
                            selected
                              ? "border-[#5B3DF5] bg-[#5B3DF5]/15 ring-1 ring-[#5B3DF5]"
                              : resolved.isDark && !isCartoon && !isVintage && !isGenZ
                                ? "border-white/15 hover:bg-white/5"
                                : "border-black/15 hover:bg-black/[0.03]"
                          )}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className={cn("w-4 h-4 rounded border flex items-center justify-center shrink-0", selected ? "bg-[#5B3DF5] border-[#5B3DF5] text-white" : "border-current/35")}>
                              {selected && <Check className="w-3 h-3" />}
                            </span>
                            <span className="truncate">{opt.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {q.type === "DROPDOWN" && (
                  <select
                    value={typeof val === "string" ? val : ""}
                    onChange={(e) => setVal(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-current/20 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]"
                  >
                    <option value="">{q.settings?.placeholder || "Select an option"}</option>
                    {(q.options || []).map((opt) => (
                      <option key={opt.id} value={opt.id} className="text-zinc-900">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}

                {q.type === "LINEAR_SCALE" && (() => {
                  const sMin = q.settings?.min ?? 1;
                  const sMax = q.settings?.max ?? 5;
                  const nums = Array.from({ length: Math.max(2, sMax - sMin + 1) }, (_, i) => sMin + i);
                  return (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {nums.map((n) => {
                          const selected = Number(val) === n;
                          return (
                            <button
                              key={n}
                              type="button"
                              onClick={() => setVal(n)}
                              className={cn(
                                "w-10 h-10 rounded-xl border text-sm font-bold transition-colors cursor-pointer",
                                selected ? "bg-[#5B3DF5] text-white border-[#5B3DF5]" : "border-current/20 hover:bg-black/5"
                              )}
                            >
                              {n}
                            </button>
                          );
                        })}
                      </div>
                      {(q.settings?.minLabel || q.settings?.maxLabel) && (
                        <div className={cn("flex justify-between text-xs", subtleTextCls)}>
                          <span>{q.settings?.minLabel || ""}</span>
                          <span>{q.settings?.maxLabel || ""}</span>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {q.type === "RATING" && (
                  <div className="flex items-center gap-2 flex-wrap">
                    {Array.from({ length: q.settings?.maxRating || 5 }, (_, i) => i + 1).map((n) => {
                      const active = Number(val || 0) >= n;
                      return (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setVal(n)}
                          aria-label={`Rate ${n}`}
                          className="p-1.5 rounded-lg border border-current/15 hover:scale-105 transition-transform cursor-pointer"
                        >
                          <Star
                            className={cn(
                              "w-6 h-6",
                              active ? "text-amber-400 fill-amber-400" : "opacity-35"
                            )}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                {qErr && (
                  <p role="alert" className="text-xs font-semibold text-rose-500 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{qErr}</span>
                  </p>
                )}
              </div>
            );
          })}

          {validationError && (
            <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {validationError}
            </div>
          )}

          {/* Single Submit Button */}
          <div className="flex justify-center pt-2">
            <Button
              type="button"
              disabled={isSubmitting}
              onClick={handleSinglePageSubmit}
              style={{ backgroundColor: isVintage ? "#C84B50" : isTechGreen ? "#76B900" : isCouture ? "#F7F0EA" : isMission ? "#E03C31" : isGenZ ? "#111118" : accentColor }}
              className={cn(
                "px-8 h-11 text-xs font-extrabold uppercase tracking-wider shadow-md",
                isTechGreen || isCouture ? "text-black" : "text-white",
                isGenZ && "border-2 border-[#111118] rounded-xl shadow-[4px_4px_0px_#A88BFA]"
              )}
            >
              <Check className="w-4 h-4 mr-1.5" />
              <span>{isSubmitting ? "Submitting..." : "Submit"}</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 6B. Interactive Step-by-Step Questions Flow (when settings.oneQuestionPerPage === true)
  return (
    <div
      data-formly-theme={resolved.preset.id}
      style={resolved.backgroundStyle}
      className={cn(
        "min-h-screen w-full flex flex-col justify-between p-4 sm:p-8 transition-colors duration-500 select-none relative overflow-hidden",
        resolved.isNothing
          ? "bg-[#FAFAFA] [background-image:radial-gradient(rgba(0,0,0,0.12)_1px,transparent_1px)] [background-size:18px_18px] text-neutral-950"
          : isCartoon
            ? cartoonPageBg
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
                        : getThemeGradient()
                        ? `bg-gradient-to-br ${getThemeGradient()}`
                        : "",
        resolved.isDark ? "text-white" : "text-slate-900"
      )}
      onKeyDown={handleKeyDown}
    >
      {/* Top Header & Optional Progress Bar */}
      <header className="w-full max-w-3xl mx-auto flex flex-col gap-3">
        <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
          <div className="flex items-center gap-2">
            {isCartoon && (
              <div className="w-7 h-7 rounded-lg border-[1.5px] border-neutral-900 bg-[#FFFDF8] flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_#171717] shrink-0">
                <CartoonMascot className="w-6 h-6" />
              </div>
            )}
            <span
              className={cn(
                "font-bold truncate max-w-[200px] sm:max-w-md",
                resolved.isNothing
                  ? "text-neutral-950 font-mono tracking-tight"
                  : isCartoon
                    ? "text-white font-[var(--font-fredoka),Fredoka,Nunito,sans-serif] font-bold"
                    : isVintage
                      ? cn("text-[#1A1A1A] font-extrabold", resolved.headingFontClass)
                      : isTechGreen
                        ? "text-white font-semibold"
                        : isCouture
                          ? cn("text-[#F7F0EA]", resolved.headingFontClass)
                          : isOrbital
                            ? cn("text-[#F8FAFC]", resolved.headingFontClass)
                            : isMission
                              ? cn("text-[#F8FAFC]", resolved.headingFontClass)
                              : isGenZ
                                ? "text-[#111118] font-[var(--font-space-grotesk),Space_Grotesk,Plus_Jakarta_Sans,sans-serif] font-extrabold"
                                : "text-slate-800 dark:text-white"
              )}
            >
              {form.title}
            </span>
          </div>
          {showProgress && (
            <div className="flex items-center gap-2 font-semibold">
              <span className={resolved.isNothing ? "font-mono text-neutral-800" : isCartoon ? "text-[#FFD400] font-extrabold" : isVintage ? "text-[#1A1A1A] font-bold" : ""}>
                {currentIndex + 1} of {totalQuestions}
              </span>
              <span className={resolved.isNothing ? "text-neutral-500 font-mono" : isCartoon ? "text-white/80 font-bold" : isVintage ? "text-[#3B3734]" : "text-slate-400"}>
                ({progressPercentage}%)
              </span>
            </div>
          )}
        </div>

        {/* Progress indicator bar */}
        {showProgress && (
          <div
            className={cn(
              "w-full overflow-hidden",
              resolved.isNothing
                ? "h-1.5 rounded-full bg-neutral-200"
                : isCartoon
                  ? "h-3 rounded-[4px] bg-[#1E2440] border-2 border-[#111318]"
                  : isVintage
                    ? "h-2.5 rounded-none bg-[#E1CEAA] border border-[#2A2623]"
                    : isTechGreen
                      ? "h-1.5 rounded-[1px] bg-[#1E1E1E]"
                      : isCouture
                        ? "h-px bg-[#3D362C]"
                        : isOrbital
                          ? "h-1.5 rounded-full bg-[#1E293B]"
                          : isMission
                            ? "h-1 rounded-[1px] bg-[#191F27]"
                            : isGenZ
                              ? "h-3 rounded-full bg-white border-2 border-[#111118]"
                              : "h-1.5 rounded-full bg-slate-200/80 dark:bg-white/10"
            )}
          >
            <div
              className={cn(
                "h-full transition-all duration-300",
                resolved.isNothing ? "rounded-full bg-red-600" : isVintage || isMission ? "rounded-none" : isTechGreen ? "rounded-[1px]" : isCouture ? "rounded-none" : "rounded-full"
              )}
              style={{
                width: `${progressPercentage}%`,
                backgroundColor: resolved.isNothing ? "#DC2626" : isCartoon ? "#FFD400" : isVintage ? "#6F9CD0" : isTechGreen ? "#76B900" : isCouture ? "#C8B28A" : isMission ? "#E03C31" : isGenZ ? "#A88BFA" : accentColor,
                backgroundImage: isOrbital ? "linear-gradient(90deg, #38BDF8, #A78BFA)" : undefined,
              }}
            />
          </div>
        )}
      </header>

      {/* Main Single-Question Interactive Container */}
      <main className="w-full max-w-2xl mx-auto my-auto py-8">
        <div
          className={cn(
            form.definition.coverImage ? "overflow-hidden" : "p-6 sm:p-10",
            "transition-all duration-200 relative",
            resolved.isNothing
              ? "bg-white text-neutral-950 border border-neutral-900 rounded-2xl shadow-none"
              : isCartoon
                ? cn(cartoonCardClass, "overflow-hidden")
                : isVintage
                  ? "bg-[#FCF6F0] text-[#1A1A1A] border border-[#8B857F] rounded-none shadow-[8px_8px_0px_#2A2623] overflow-hidden"
                  : isTechGreen
                    ? "bg-[#141414] text-white border border-[#2A2A2A] rounded-[2px] shadow-[0_4px_24px_rgba(0,0,0,0.65)] overflow-hidden"
                    : isCouture
                      ? "bg-[#111111] text-[#F7F0EA] border border-[#C8B28A]/85 rounded-[2px] shadow-[0_12px_48px_rgba(0,0,0,0.85)] overflow-hidden"
                      : isOrbital
                        ? "bg-[#0F172A]/75 backdrop-blur-md text-[#F8FAFC] border border-slate-400/20 rounded-[6px] shadow-[0_12px_40px_rgba(0,0,0,0.65)] overflow-hidden"
                        : isMission
                          ? "bg-[#12161C] text-[#F8FAFC] border border-[#262B33] rounded-[4px] shadow-[0_12px_36px_rgba(0,0,0,0.65)] overflow-hidden"
                          : isGenZ
                            ? "bg-white text-[#111118] border-[2.5px] border-[#111118] rounded-[16px] shadow-[6px_6px_0px_#111118] overflow-hidden"
                            : "bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-xl"
          )}
        >
          {isCartoon && <CartoonBroadcastBar />}
          {isVintage && <VintageSplitAccentBar />}
          {isTechGreen && (
            <>
              <TechGreenTopBar />
              <TechGreenCircuitAccent className="w-64 h-32 absolute top-0 right-0 opacity-80 z-0" />
            </>
          )}
          {isOrbital && (
            <>
              <OrbitalTopBar />
              <OrbitalRingAccent className="w-56 h-32 absolute top-0 right-0 opacity-90 z-0" />
            </>
          )}
          {isMission && <MissionTopRule />}
          {/* Cover image banner if configured on form */}
          {form.definition.coverImage ? (
            <FormCoverBanner
              coverImage={form.definition.coverImage}
              imageUrl={`/api/public/forms/${form.id}/assets/${form.definition.coverImage.assetId}`}
              isNothingTheme={resolved.isNothing}
              isCartoonTheme={isCartoon}
              isVintageTheme={isVintage}
              isTechGreenTheme={isTechGreen}
              isCoutureTheme={isCouture}
              isOrbitalTheme={isOrbital}
              isMissionTheme={isMission}
            />
          ) : isCartoon ? (
            <CartoonHeaderDoodle className="hidden sm:block w-28 h-22 absolute top-2 right-2 opacity-60 z-0" />
          ) : null}

          {/* Question and Interactive Content Wrapper */}
          <div className={cn("relative z-10", form.definition.coverImage ? "p-6 sm:p-10" : "")}>
            {isCartoon && (
              <div className="mb-4 pt-2">
                <CartoonBroadcastLabel />
              </div>
            )}
            {isTechGreen && <TechGreenPortalLabel className="mb-4" />}
            {isCouture && (
              <>
                <CouturePortalLabel className="mb-4" />
                <CoutureOrnamentDivider className="mb-5" />
              </>
            )}
            {isOrbital && <OrbitalPortalLabel className="mb-4" />}
            {isMission && <MissionPortalLabel className="mb-4" />}
            {isGenZ && (
              <div className="mb-4">
                <GenZStickerBadge />
              </div>
            )}
            {/* Render any image blocks positioned with this question */}
            {currentStepImages.map((imgBlock) => (
              <RenderedImageBlock
                key={imgBlock.id}
                block={imgBlock}
                imageUrl={`/api/public/forms/${form.id}/assets/${imgBlock.assetId}`}
                className="mb-6"
              />
            ))}

            {/* Question Index Badge */}
            <div className="flex items-center gap-2 mb-4">
              {showNumbers && (
                isVintage ? (
                  <span className="text-sm font-extrabold px-2 py-0.5 bg-[#6F9CD0] text-white border border-[#2A2623] rounded-none shadow-[2px_2px_0px_#2A2623]">
                    {currentIndex + 1}
                  </span>
                ) : isTechGreen ? (
                  <span className="text-xs font-extrabold px-2 py-0.5 bg-[#76B900] text-black rounded-[2px]">
                    {currentIndex + 1}
                  </span>
                ) : isCouture ? (
                  <span className="text-xs font-semibold px-2 py-0.5 border border-[#C8B28A] text-[#C8B28A] bg-[#191817] rounded-[2px]">
                    {currentIndex + 1}
                  </span>
                ) : isOrbital ? (
                  <span className="text-xs font-mono font-bold px-2 py-0.5 bg-[#38BDF8]/15 border border-[#38BDF8]/45 text-[#38BDF8] rounded-[6px]">
                    {String(currentIndex + 1).padStart(2, "0")}
                  </span>
                ) : isMission ? (
                  <span className="text-xs font-bold px-2.5 py-0.5 bg-[#E03C31] text-white rounded-[2px] tracking-[0.08em]">
                    {String(currentIndex + 1).padStart(2, "0")}
                  </span>
                ) : isGenZ ? (
                  <span className="text-xs font-extrabold px-2.5 py-0.5 bg-[#A88BFA] text-[#111118] border-2 border-[#111118] rounded-full shadow-[2px_2px_0px_#111118]">
                    {String(currentIndex + 1).padStart(2, "0")}
                  </span>
                ) : (
                  <span
                    className={cn(
                      "text-xs font-bold px-2.5 py-1 rounded-full text-white",
                      isCartoon && "border-[1.5px] border-neutral-900"
                    )}
                    style={{ backgroundColor: accentColor }}
                  >
                    {currentIndex + 1}
                  </span>
                )
              )}
              {currentQuestion.required && (
                <span
                  className={cn(
                    "text-xs font-medium px-2 py-0.5 border",
                    isCartoon
                      ? "rounded-[6px] text-white bg-[#FF3B7F] border-2 border-[#111318] shadow-[2px_2px_0px_#111318] uppercase tracking-[0.06em] font-extrabold text-[10px]"
                      : isVintage
                        ? "rounded-none text-[#C84B50] bg-[#FCF6F0] border-[#C84B50] uppercase tracking-[0.08em] font-bold text-[10px]"
                        : isTechGreen
                          ? "rounded-[2px] text-[#76B900] bg-[#1E1E1E] border-[#76B900]/45 uppercase tracking-[0.08em] font-bold text-[10px]"
                          : isCouture
                            ? "rounded-[2px] text-[#C8B28A] bg-transparent border-[#3D362C] uppercase tracking-[0.14em] font-semibold text-[10px]"
                            : isOrbital
                              ? "rounded-[6px] text-[#38BDF8] bg-[#1E293B]/80 border-slate-400/20 font-mono uppercase tracking-[0.1em] font-semibold text-[10px]"
                              : isMission
                                ? "rounded-[2px] text-[#C8A96E] bg-transparent border-[#C8A96E]/55 uppercase tracking-[0.12em] font-bold text-[10px]"
                                : isGenZ
                                  ? "rounded-full text-white bg-[#FF7A6B] border-2 border-[#111118] uppercase tracking-[0.08em] font-extrabold text-[10px] shadow-[2px_2px_0px_#111118]"
                                  : "rounded-md text-rose-500 bg-rose-50 dark:bg-rose-950/40 border-rose-100 dark:border-rose-900/30"
                  )}
                >
                  Required
                </span>
              )}
            </div>

            {/* Question Label & Description */}
            <h2
              className={cn(
                "text-xl sm:text-2xl font-bold tracking-tight mb-2",
                isCartoon && !form.definition.coverImage && "sm:pr-24",
                isCartoon
                  ? resolved.headingFontClass
                  : isTechGreen
                    ? cn("text-white", resolved.headingFontClass)
                    : isCouture
                      ? cn("text-[#F7F0EA]", resolved.headingFontClass)
                      : isOrbital
                        ? cn("text-[#F8FAFC]", resolved.headingFontClass)
                        : isMission
                          ? cn("text-[#F8FAFC]", resolved.headingFontClass)
                          : "text-slate-900 dark:text-white"
              )}
            >
              {currentQuestion.label}
            </h2>
            {currentQuestion.description && (
              <p
                className={cn(
                  "text-sm mb-6 leading-relaxed",
                  isCartoon
                    ? resolved.bodyFontClass
                    : isTechGreen
                      ? "text-[#A0A0A0]"
                      : isCouture
                        ? cn("text-[#B8ACA0]", resolved.bodyFontClass)
                        : isOrbital
                          ? "text-[#94A3B8]"
                          : isMission
                            ? "text-[#9AA4B2]"
                            : "text-slate-500 dark:text-slate-400"
                )}
              >
                {currentQuestion.description}
              </p>
            )}

            {/* Question Input Renderers */}
            <div className="mt-6 mb-4">
              {currentQuestion.type === "SHORT_TEXT" && (
                <Input
                  ref={inputRef as any}
                  type="text"
                  placeholder={currentQuestion.settings?.placeholder || "Type your answer here..."}
                  value={answers[currentQuestion.id] || ""}
                  onChange={(e) => updateAnswer(e.target.value)}
                  className={cn(
                    "h-12 text-base px-4 focus-visible:ring-2",
                    isCartoon ? cn("rounded-xl", cartoonInputClass) : isVintage ? vintageInputClass : isTechGreen ? TECH_GREEN_INPUT_CLASS : isCouture ? COUTURE_INPUT_CLASS : isOrbital ? ORBITAL_INPUT_CLASS : isMission ? MISSION_INPUT_CLASS : isGenZ ? GENZ_INPUT_CLASS : "rounded-xl border-slate-200 dark:border-white/10"
                  )}
                />
              )}

              {currentQuestion.type === "LONG_TEXT" && (
                <Textarea
                  ref={inputRef as any}
                  rows={4}
                  placeholder={currentQuestion.settings?.placeholder || "Type your detailed answer here..."}
                  value={answers[currentQuestion.id] || ""}
                  onChange={(e) => updateAnswer(e.target.value)}
                  className={cn(
                    "text-base p-4 focus-visible:ring-2 resize-none",
                    isCartoon ? cn("rounded-xl", cartoonInputClass) : isVintage ? vintageInputClass : isTechGreen ? TECH_GREEN_INPUT_CLASS : isCouture ? COUTURE_INPUT_CLASS : isOrbital ? ORBITAL_INPUT_CLASS : isMission ? MISSION_INPUT_CLASS : isGenZ ? GENZ_INPUT_CLASS : "rounded-xl border-slate-200 dark:border-white/10"
                  )}
                />
              )}

              {currentQuestion.type === "EMAIL" && (
                <Input
                  ref={inputRef as any}
                  type="email"
                  placeholder={currentQuestion.settings?.placeholder || "name@example.com"}
                  value={answers[currentQuestion.id] || ""}
                  onChange={(e) => updateAnswer(e.target.value)}
                  className={cn(
                    "h-12 text-base px-4 focus-visible:ring-2",
                    isCartoon ? cn("rounded-xl", cartoonInputClass) : isVintage ? vintageInputClass : isTechGreen ? TECH_GREEN_INPUT_CLASS : isCouture ? COUTURE_INPUT_CLASS : isOrbital ? ORBITAL_INPUT_CLASS : isMission ? MISSION_INPUT_CLASS : isGenZ ? GENZ_INPUT_CLASS : "rounded-xl border-slate-200 dark:border-white/10"
                  )}
                />
              )}

              {currentQuestion.type === "PHONE" && (
                <Input
                  ref={inputRef as any}
                  type="tel"
                  placeholder={currentQuestion.settings?.placeholder || "+1 555-0199"}
                  value={answers[currentQuestion.id] || ""}
                  onChange={(e) => updateAnswer(e.target.value)}
                  className={cn(
                    "h-12 text-base px-4 focus-visible:ring-2",
                    isCartoon ? cn("rounded-xl", cartoonInputClass) : isVintage ? vintageInputClass : isTechGreen ? TECH_GREEN_INPUT_CLASS : isCouture ? COUTURE_INPUT_CLASS : isOrbital ? ORBITAL_INPUT_CLASS : isMission ? MISSION_INPUT_CLASS : isGenZ ? GENZ_INPUT_CLASS : "rounded-xl border-slate-200 dark:border-white/10"
                  )}
                />
              )}

              {currentQuestion.type === "NUMBER" && (
                <Input
                  ref={inputRef as any}
                  type="number"
                  placeholder={currentQuestion.settings?.placeholder || "Enter a number..."}
                  value={answers[currentQuestion.id] ?? ""}
                  onChange={(e) => updateAnswer(e.target.value === "" ? "" : Number(e.target.value))}
                  className={cn(
                    "h-12 text-base px-4 focus-visible:ring-2",
                    isCartoon ? cn("rounded-xl", cartoonInputClass) : isVintage ? vintageInputClass : isTechGreen ? TECH_GREEN_INPUT_CLASS : isCouture ? COUTURE_INPUT_CLASS : isOrbital ? ORBITAL_INPUT_CLASS : isMission ? MISSION_INPUT_CLASS : isGenZ ? GENZ_INPUT_CLASS : "rounded-xl border-slate-200 dark:border-white/10"
                  )}
                />
              )}

              {currentQuestion.type === "DATE" && (
                <Input
                  ref={inputRef as any}
                  type="date"
                  value={answers[currentQuestion.id] || ""}
                  onChange={(e) => updateAnswer(e.target.value)}
                  className={cn(
                    "h-12 text-base px-4 focus-visible:ring-2",
                    isCartoon ? cn("rounded-xl", cartoonInputClass) : isVintage ? vintageInputClass : isTechGreen ? TECH_GREEN_INPUT_CLASS : isCouture ? COUTURE_INPUT_CLASS : isOrbital ? ORBITAL_INPUT_CLASS : isMission ? MISSION_INPUT_CLASS : isGenZ ? GENZ_INPUT_CLASS : "rounded-xl border-slate-200 dark:border-white/10"
                  )}
                />
              )}

              {currentQuestion.type === "MULTIPLE_CHOICE" && (
                <div className="space-y-2.5">
                  {(currentQuestion.options || []).map((opt, i) => {
                    const isSelected = answers[currentQuestion.id] === opt.value;
                    return (
                      <button
                        key={opt.id || i}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => updateAnswer(opt.value)}
                        className={cn(
                          "w-full text-left px-4 py-3 border font-medium text-sm flex items-center justify-between transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
                          isVintage ? "rounded-none" : "rounded-xl",
                          isCartoon
                            ? isSelected
                              ? "border-2 border-[#111318] bg-[#FFF2B2] text-[#111318] font-bold shadow-[3px_3px_0px_#111318] rounded-[8px] focus-visible:ring-[#00AEEF]"
                              : "border-2 border-[#111318] bg-white text-[#111318] hover:bg-[#FFF2B2]/60 rounded-[8px] focus-visible:ring-[#00AEEF]"
                            : isVintage
                              ? isSelected
                                ? "border-[#2A2623] bg-[#E1CEAA]/45 text-[#1A1A1A] font-bold shadow-[2px_2px_0px_#2A2623] focus-visible:ring-[#6F9CD0]"
                                : "border-[#8B857F]/70 bg-transparent text-[#1A1A1A] hover:border-[#2A2623] hover:bg-[#E1CEAA]/30 focus-visible:ring-[#6F9CD0]"
                              : isTechGreen
                                ? isSelected
                                  ? "border-[#76B900] bg-[#76B900]/12 text-white font-semibold rounded-[2px] focus-visible:ring-[#76B900]"
                                  : "border-[#2A2A2A] bg-[#1E1E1E] text-[#A0A0A0] hover:border-[#76B900]/60 hover:text-white rounded-[2px]"
                                : isCouture
                                  ? isSelected
                                    ? "border-[#C8B28A] bg-[#C8B28A]/10 text-[#F7F0EA] font-medium rounded-[2px] focus-visible:ring-[#C8B28A]"
                                    : "border-[#3D362C] bg-[#191817]/60 text-[#B8ACA0] hover:border-[#C8B28A]/60 hover:text-[#F7F0EA] rounded-[2px]"
                                  : isOrbital
                                    ? isSelected
                                      ? "border-[#38BDF8] bg-[#38BDF8]/12 text-[#F8FAFC] font-medium rounded-[6px] focus-visible:ring-[#38BDF8]"
                                      : "border-slate-400/20 bg-[#1E293B]/60 text-[#94A3B8] hover:border-[#38BDF8]/60 hover:text-[#F8FAFC] rounded-[6px]"
                                    : isMission
                                      ? isSelected
                                        ? "border-[#C8A96E] bg-[#E03C31]/12 text-[#F8FAFC] font-semibold rounded-[4px] focus-visible:ring-[#C8A96E]"
                                        : "border-[#262B33] bg-[#191F27] text-[#9AA4B2] hover:border-[#C8A96E]/60 hover:text-[#F8FAFC] rounded-[4px]"
                                      : isGenZ
                                        ? isSelected
                                          ? "border-2 border-[#111118] bg-[#C4C8FF] text-[#111118] font-bold rounded-[12px] shadow-[3px_3px_0px_#111118]"
                                          : "border-2 border-[#111118] bg-white text-[#111118] hover:bg-[#FFFDF2] rounded-[12px]"
                                        : isSelected
                                        ? "border-violet-600 bg-violet-50/60 dark:bg-violet-950/40 text-violet-900 dark:text-violet-300 shadow-xs"
                                        : "border-slate-200 dark:border-white/10 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "w-5 h-5 flex items-center justify-center text-xs font-semibold",
                              isVintage ? "rounded-none" : "rounded-md",
                              isCartoon
                                ? isSelected
                                  ? "text-white border-[1.5px] border-neutral-950"
                                  : "bg-white text-neutral-900 border-[1.5px] border-neutral-900/70"
                                : isVintage
                                  ? isSelected
                                    ? "bg-[#6F9CD0] text-white border border-[#2A2623]"
                                    : "bg-white text-[#1A1A1A] border border-[#2A2623]"
                                  : isSelected
                                    ? "bg-violet-600 text-white"
                                    : "bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-white/10"
                            )}
                            style={isCartoon && isSelected ? { backgroundColor: accentColor } : undefined}
                          >
                            {isVintage && isSelected ? "✕" : String.fromCharCode(65 + i)}
                          </span>
                          <span>{opt.label}</span>
                        </div>
                        {isSelected && <Check className={cn("w-4 h-4", isCartoon ? "text-neutral-950 stroke-[2.5]" : "text-violet-600")} />}
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQuestion.type === "DROPDOWN" && (
                <div className="space-y-2.5">
                  {(currentQuestion.options || []).map((opt, i) => {
                    const isSelected = answers[currentQuestion.id] === opt.value;
                    return (
                      <button
                        key={opt.id || i}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => updateAnswer(opt.value)}
                        className={cn(
                          "w-full text-left px-4 py-3 rounded-xl border font-medium text-sm flex items-center justify-between transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
                          isCartoon
                            ? isSelected
                              ? "border-2 border-[#111318] bg-[#FFF2B2] text-[#111318] font-bold shadow-[3px_3px_0px_#111318] rounded-[8px] focus-visible:ring-[#00AEEF]"
                              : "border-2 border-[#111318] bg-white text-[#111318] hover:bg-[#FFF2B2]/60 rounded-[8px] focus-visible:ring-[#00AEEF]"
                            : isSelected
                              ? "border-violet-600 bg-violet-50/60 dark:bg-violet-950/40 text-violet-900 dark:text-violet-300"
                              : "border-slate-200 dark:border-white/10 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200"
                        )}
                      >
                        <span>{opt.label}</span>
                        {isSelected && <Check className={cn("w-4 h-4", isCartoon ? "text-neutral-950 stroke-[2.5]" : "text-violet-600")} />}
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQuestion.type === "CHECKBOX" && (
                <div className="space-y-2.5">
                  {(currentQuestion.options || []).map((opt, i) => {
                    const selectedArr = Array.isArray(answers[currentQuestion.id])
                      ? (answers[currentQuestion.id] as string[])
                      : [];
                    const isSelected = selectedArr.includes(opt.value);

                    return (
                      <button
                        key={opt.id || i}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          const next = isSelected
                            ? selectedArr.filter((item) => item !== opt.value)
                            : [...selectedArr, opt.value];
                          updateAnswer(next);
                        }}
                        className={cn(
                          "w-full text-left px-4 py-3 border font-medium text-sm flex items-center justify-between transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
                          isVintage ? "rounded-none" : "rounded-xl",
                          isCartoon
                            ? isSelected
                              ? "border-2 border-[#111318] bg-[#FFF2B2] text-[#111318] font-bold shadow-[3px_3px_0px_#111318] rounded-[8px] focus-visible:ring-[#00AEEF]"
                              : "border-2 border-[#111318] bg-white text-[#111318] hover:bg-[#FFF2B2]/60 rounded-[8px] focus-visible:ring-[#00AEEF]"
                            : isVintage
                              ? isSelected
                                ? "border-[#2A2623] bg-[#E1CEAA]/45 text-[#1A1A1A] font-bold shadow-[2px_2px_0px_#2A2623] focus-visible:ring-[#6F9CD0]"
                                : "border-[#8B857F]/70 bg-transparent text-[#1A1A1A] hover:border-[#2A2623] hover:bg-[#E1CEAA]/30 focus-visible:ring-[#6F9CD0]"
                              : isTechGreen
                                ? isSelected
                                  ? "border-[#76B900] bg-[#76B900]/12 text-white font-semibold rounded-[2px] focus-visible:ring-[#76B900]"
                                  : "border-[#2A2A2A] bg-[#1E1E1E] text-[#A0A0A0] hover:border-[#76B900]/60 hover:text-white rounded-[2px]"
                                : isCouture
                                  ? isSelected
                                    ? "border-[#C8B28A] bg-[#C8B28A]/10 text-[#F7F0EA] font-medium rounded-[2px] focus-visible:ring-[#C8B28A]"
                                    : "border-[#3D362C] bg-[#191817]/60 text-[#B8ACA0] hover:border-[#C8B28A]/60 hover:text-[#F7F0EA] rounded-[2px]"
                                  : isOrbital
                                    ? isSelected
                                      ? "border-[#38BDF8] bg-[#38BDF8]/12 text-[#F8FAFC] font-medium rounded-[6px] focus-visible:ring-[#38BDF8]"
                                      : "border-slate-400/20 bg-[#1E293B]/60 text-[#94A3B8] hover:border-[#38BDF8]/60 hover:text-[#F8FAFC] rounded-[6px]"
                                    : isMission
                                      ? isSelected
                                        ? "border-[#C8A96E] bg-[#E03C31]/12 text-[#F8FAFC] font-semibold rounded-[4px] focus-visible:ring-[#C8A96E]"
                                        : "border-[#262B33] bg-[#191F27] text-[#9AA4B2] hover:border-[#C8A96E]/60 hover:text-[#F8FAFC] rounded-[4px]"
                                      : isGenZ
                                        ? isSelected
                                          ? "border-2 border-[#111118] bg-[#C4C8FF] text-[#111118] font-bold rounded-[12px] shadow-[3px_3px_0px_#111118]"
                                          : "border-2 border-[#111118] bg-white text-[#111118] hover:bg-[#FFFDF2] rounded-[12px]"
                                        : isSelected
                                        ? "border-violet-600 bg-violet-50/60 dark:bg-violet-950/40 text-violet-900 dark:text-violet-300 shadow-xs"
                                        : "border-slate-200 dark:border-white/10 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200"
                        )}
                      >
                        <span>{opt.label}</span>
                        <div
                          className={cn(
                            "w-5 h-5 flex items-center justify-center border transition-colors",
                            isVintage ? "rounded-none" : "rounded-md",
                            isCartoon
                              ? isSelected
                                ? "border-2 border-neutral-950 text-white"
                                : "border-2 border-neutral-900/70 bg-white"
                              : isVintage
                                ? isSelected
                                  ? "bg-[#6F9CD0] border-[#2A2623] text-white"
                                  : "border-[#2A2623] bg-white"
                                : isSelected
                                  ? "bg-violet-600 border-violet-600 text-white"
                                  : "border-slate-300 dark:border-white/20 bg-white dark:bg-slate-800"
                          )}
                          style={isCartoon && isSelected ? { backgroundColor: accentColor } : undefined}
                        >
                          {isSelected && (isVintage ? <span className="text-[11px] font-black leading-none">✕</span> : <Check className="w-3.5 h-3.5 stroke-[2.5]" />)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQuestion.type === "RATING" && (
                <div className="flex items-center justify-center gap-3 py-4">
                  {[1, 2, 3, 4, 5].map((ratingVal) => {
                    const currentRating = Number(answers[currentQuestion.id]) || 0;
                    const isActive = ratingVal <= currentRating;
                    return (
                      <button
                        key={ratingVal}
                        type="button"
                        aria-label={`Rate ${ratingVal} out of 5`}
                        aria-pressed={isActive}
                        onClick={() => updateAnswer(ratingVal)}
                        className={cn(
                          "p-3 rounded-2xl transition-all duration-150 flex flex-col items-center gap-1.5 hover:scale-110 focus-visible:outline-none focus-visible:ring-2",
                          isActive
                            ? isCartoon
                              ? "text-amber-500 bg-amber-100 border-2 border-neutral-900 shadow-[2px_2px_0px_0px_#171717]"
                              : "text-amber-500 bg-amber-50 dark:bg-amber-950/40"
                            : isCartoon
                              ? "text-neutral-400 border-2 border-transparent hover:border-neutral-900/40 hover:text-amber-500"
                              : "text-slate-300 dark:text-slate-600 hover:text-amber-400"
                        )}
                      >
                        <Star className={cn("w-8 h-8", isActive ? (isCartoon ? "fill-amber-400 text-neutral-900" : "fill-amber-400") : "")} />
                        <span className={cn("text-xs font-bold", isCartoon ? "text-neutral-900" : "text-slate-600 dark:text-slate-300")}>
                          {ratingVal}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Validation Error Message */}
            {validationError && (
              <p className="text-xs font-medium text-rose-600 mt-2 animate-in fade-in">
                {validationError}
              </p>
            )}

            {/* Action Row */}
            <div
              className={cn(
                "flex items-center justify-between pt-6 border-t mt-6",
                isCartoon
                  ? "border-neutral-900/15"
                  : isTechGreen
                    ? "border-[#2A2A2A]"
                    : isCouture
                      ? "border-[#3D362C]"
                      : isOrbital
                        ? "border-slate-400/18"
                        : isMission
                          ? "border-[#262B33]"
                          : isVintage
                            ? "border-[#8B857F]"
                            : "border-slate-100 dark:border-white/5"
              )}
            >
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={currentIndex === 0}
                onClick={handlePrev}
                className={cn(
                  isCartoon
                    ? "border-2 border-neutral-900/80 bg-white text-neutral-950 hover:bg-neutral-100 rounded-xl font-bold"
                    : isVintage
                      ? "border border-[#8B857F] bg-[#E1CEAA] text-[#1A1A1A] hover:bg-[#d6c096] rounded-none font-bold uppercase tracking-[0.08em] text-xs"
                      : isTechGreen
                        ? "border border-[#2A2A2A] bg-transparent text-[#A0A0A0] hover:border-white hover:text-white rounded-[2px] font-bold uppercase tracking-[0.08em] text-xs"
                        : isCouture
                          ? "border border-transparent bg-transparent text-[#B8ACA0] hover:border-[#3D362C] hover:text-[#F7F0EA] rounded-[2px] font-semibold uppercase tracking-[0.14em] text-[11px]"
                          : isOrbital
                            ? "border border-slate-400/20 bg-transparent text-[#94A3B8] hover:border-[#A78BFA] hover:text-[#F8FAFC] rounded-[6px] font-mono font-semibold uppercase tracking-[0.1em] text-xs"
                            : isMission
                              ? "border border-[#262B33] bg-transparent text-[#9AA4B2] hover:border-[#C8A96E] hover:text-[#F8FAFC] rounded-[4px] font-bold uppercase tracking-[0.12em] text-xs"
                              : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                )}
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Previous
              </Button>

              <div className="flex items-center gap-3">
                {currentQuestion.type !== "LONG_TEXT" && (
                  <span
                    className={cn(
                      "hidden sm:inline-block text-xs",
                      isCartoon ? "text-neutral-500" : isTechGreen ? "text-[#A0A0A0]" : "text-slate-400"
                    )}
                  >
                    press{" "}
                    <kbd
                      className={cn(
                        "font-semibold",
                        isCartoon ? "text-neutral-900" : isTechGreen ? "text-white" : "text-slate-600 dark:text-slate-300"
                      )}
                    >
                      Enter ↵
                    </kbd>
                  </span>
                )}

                {currentIndex < totalQuestions - 1 ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    style={resolved.isNothing ? undefined : { backgroundColor: isVintage ? "#C84B50" : isTechGreen ? "#76B900" : isCouture ? "#F7F0EA" : isOrbital ? "#38BDF8" : isMission ? "#E03C31" : isGenZ ? "#111118" : accentColor }}
                    className={cn(
                      "px-5",
                      resolved.isNothing
                        ? "text-white bg-neutral-950 hover:bg-neutral-800 rounded-xl font-bold shadow-none"
                        : isCartoon
                          ? "text-white rounded-xl font-bold border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#171717] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none focus-visible:ring-2 focus-visible:ring-neutral-950"
                          : isVintage
                            ? "text-white rounded-none font-bold uppercase tracking-[0.08em] text-xs border border-[#2A2623] shadow-[3px_3px_0px_#2A2623] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#2A2623]"
                            : isTechGreen
                              ? "text-black hover:bg-[#8AD800] rounded-[2px] font-extrabold uppercase tracking-[0.08em] text-xs hover:shadow-[0_0_14px_rgba(118,185,0,0.35)]"
                              : isCouture
                                ? "text-[#0D0D0D] hover:bg-white border border-[#F7F0EA] hover:border-[#C8B28A] rounded-[2px] font-bold uppercase tracking-[0.14em] text-[11px]"
                                : isOrbital
                                  ? "text-[#030712] hover:bg-[#7DD3FC] rounded-[6px] font-mono font-bold uppercase tracking-[0.1em] text-xs hover:shadow-[0_0_18px_rgba(56,189,248,0.3)]"
                                  : isMission
                                    ? "text-white hover:bg-[#F04A3F] rounded-[4px] font-bold uppercase tracking-[0.12em] text-xs hover:shadow-[0_0_18px_rgba(224,60,49,0.35)]"
                                    : isGenZ
                                      ? "text-white border-2 border-[#111118] rounded-[12px] shadow-[4px_4px_0px_#A88BFA] hover:shadow-[5px_5px_0px_#FF85C0] font-extrabold uppercase tracking-[0.08em] text-xs"
                                      : "text-white shadow-md hover:opacity-90"
                    )}
                  >
                    <span>Next</span>
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                ) : isVintage ? (
                  <footer
                    className="w-full text-center py-3 text-[10px] font-bold tracking-[0.08em] text-[#3B3734] uppercase select-none"
                    aria-hidden="true"
                  >
                    <span>Formly · Retro 90s Vintage</span>
                  </footer>
                ) : isTechGreen ? (
                  <footer
                    className="w-full text-center py-3 text-[10px] font-semibold tracking-[0.08em] text-[#A0A0A0] uppercase select-none"
                    aria-hidden="true"
                  >
                    <span>Powered by Formly · Tech Green Theme</span>
                  </footer>
                ) : isCouture ? (
                  <footer
                    className="w-full text-center py-3 text-[10px] font-semibold tracking-[0.14em] text-[#B8ACA0] uppercase select-none"
                    aria-hidden="true"
                  >
                    <span>Powered by Formly · Atelier Couture</span>
                  </footer>
                ) : isOrbital ? (
                  <footer
                    className="w-full text-center py-3 text-[10px] font-mono font-semibold tracking-[0.12em] text-[#94A3B8] uppercase select-none"
                    aria-hidden="true"
                  >
                    <span>Formly · Deep Space Orbital</span>
                  </footer>
                ) : isMission ? (
                  <footer
                    className="w-full text-center py-3 text-[10px] font-bold tracking-[0.12em] text-[#9AA4B2] uppercase select-none"
                    aria-hidden="true"
                  >
                    <span>Formly · Deep Space Mission</span>
                  </footer>
                ) : (
                  <Button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleSubmit}
                    style={resolved.isNothing ? undefined : { backgroundColor: isVintage ? "#C84B50" : isTechGreen ? "#76B900" : isCouture ? "#F7F0EA" : isOrbital ? "#38BDF8" : isMission ? "#E03C31" : isGenZ ? "#111118" : accentColor }}
                    className={cn(
                      "px-6 font-semibold relative",
                      resolved.isNothing
                        ? "text-white bg-neutral-950 hover:bg-neutral-800 rounded-xl font-bold shadow-none"
                        : isCartoon
                          ? "text-white rounded-xl font-bold border-2 border-neutral-950 shadow-[3px_3px_0px_0px_#171717] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#171717] focus-visible:ring-2 focus-visible:ring-neutral-950"
                          : isVintage
                            ? "text-white rounded-none font-bold uppercase tracking-[0.08em] text-xs border border-[#2A2623] shadow-[3px_3px_0px_#2A2623] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#2A2623]"
                            : isTechGreen
                              ? "text-black hover:bg-[#8AD800] rounded-[2px] font-extrabold uppercase tracking-[0.08em] text-xs hover:shadow-[0_0_14px_rgba(118,185,0,0.35)]"
                              : isCouture
                                ? "text-[#0D0D0D] hover:bg-white border border-[#F7F0EA] hover:border-[#C8B28A] rounded-[2px] font-bold uppercase tracking-[0.14em] text-[11px]"
                                : isOrbital
                                  ? "text-[#030712] hover:bg-[#7DD3FC] rounded-[6px] font-mono font-bold uppercase tracking-[0.1em] text-xs hover:shadow-[0_0_18px_rgba(56,189,248,0.3)]"
                                  : isMission
                                    ? "text-white hover:bg-[#F04A3F] rounded-[4px] font-bold uppercase tracking-[0.12em] text-xs hover:shadow-[0_0_18px_rgba(224,60,49,0.35)]"
                                    : isGenZ
                                      ? "text-white border-2 border-[#111118] rounded-[12px] shadow-[4px_4px_0px_#A88BFA] hover:shadow-[5px_5px_0px_#FF85C0] font-extrabold uppercase tracking-[0.08em] text-xs"
                                      : "text-white shadow-md hover:opacity-90"
                    )}
                  >
                    <span>{isSubmitting ? "Submitting..." : "Submit"}</span>
                    <Check className="w-4 h-4 ml-1.5" />
                    {resolved.isNothing && (
                      <span className="w-2 h-2 rounded-full bg-red-600 absolute -top-1 -right-1 shadow-xs" />
                    )}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Footer */}
      {resolved.isNothing ? (
        <footer
          className="w-full text-center py-3 text-[10px] font-mono tracking-[0.25em] text-neutral-500 uppercase flex items-center justify-center gap-2 select-none"
          aria-hidden="true"
        >
          <span>BUILT WITH FORMLY</span>
          <span className="text-red-600 font-bold">—</span>
          <span>SIMPLE FORMS FOR A BRIGHTER TOMORROW</span>
        </footer>
      ) : isCartoon ? (
        <footer
          className="w-full text-center py-3 text-[10px] font-extrabold tracking-[0.08em] text-[#FFD400] uppercase flex items-center justify-center gap-2 select-none"
          aria-hidden="true"
        >
          <span className="w-2 h-2 rounded-[2px] bg-[#00AEEF] border border-white/40" />
          <span>Formly // Toon Channel</span>
        </footer>
      ) : isVintage ? (
        <footer
          className="w-full text-center py-3 text-[10px] font-bold tracking-[0.08em] text-[#3B3734] uppercase select-none"
          aria-hidden="true"
        >
          <span>Formly · Retro 90s Vintage</span>
        </footer>
      ) : isTechGreen ? (
        <footer
          className="w-full text-center py-3 text-[10px] font-semibold tracking-[0.08em] text-[#A0A0A0] uppercase select-none"
          aria-hidden="true"
        >
          <span>Powered by Formly · Tech Green Theme</span>
        </footer>
      ) : isCouture ? (
        <footer
          className="w-full text-center py-3 text-[10px] font-semibold tracking-[0.14em] text-[#B8ACA0] uppercase select-none"
          aria-hidden="true"
        >
          <span>Powered by Formly · Atelier Couture</span>
        </footer>
      ) : isOrbital ? (
        <footer
          className="w-full text-center py-3 text-[10px] font-mono font-semibold tracking-[0.12em] text-[#94A3B8] uppercase select-none"
          aria-hidden="true"
        >
          <span>Formly · Deep Space Orbital</span>
        </footer>
      ) : isMission ? (
        <footer
          className="w-full text-center py-3 text-[10px] font-bold tracking-[0.12em] text-[#9AA4B2] uppercase select-none"
          aria-hidden="true"
        >
          <span>Formly · Deep Space Mission</span>
        </footer>
      ) : isGenZ ? (
        <footer
          className="w-full text-center py-3 text-[10px] font-extrabold tracking-[0.08em] text-[#111118] uppercase select-none"
          aria-hidden="true"
        >
          <span>Formly // Drop Club</span>
        </footer>
      ) : (
        <footer className="w-full text-center py-2 text-xs text-slate-400 flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-violet-500" />
          <span>Powered by Formly — Responsive & Accessible</span>
        </footer>
      )}
    </div>
  );
}
