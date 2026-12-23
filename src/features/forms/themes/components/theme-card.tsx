"use client";

import React from "react";
import { FormlyThemePreset } from "../catalog";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { CartoonMascot } from "./cartoon-motif";

interface ThemeCardProps {
  preset: FormlyThemePreset;
  isSelected: boolean;
  onSelect: () => void;
}

export function ThemeCard({ preset, isSelected, onSelect }: ThemeCardProps) {
  const isNothing = preset.id === "nothing";
  const isCartoon = preset.id === "cartoon";
  const isVintage = preset.id === "vintage";
  const isTechGreen = preset.id === "tech-green-dark";
  const isCouture = preset.id === "atelier-couture-dark";
  const isOrbital = preset.id === "deep-space-orbital";
  const isMission = preset.id === "deep-space-mission";
  const isGenZ = preset.id === "gen-z";

  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      aria-label={`${preset.name} theme, ${preset.badgeLabel || preset.category} category. ${preset.description}`}
      onClick={onSelect}
      className={cn(
        "group relative flex flex-col w-full text-left rounded-2xl border transition-all duration-200 outline-none overflow-hidden",
        "hover:shadow-lg hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2",
        isSelected
          ? isNothing
            ? "border-neutral-900 ring-2 ring-neutral-900/20 shadow-md bg-white dark:bg-slate-900"
            : isCartoon
              ? "border-[#111318] ring-2 ring-[#00AEEF]/45 shadow-md bg-white dark:bg-slate-900"
              : isVintage
                ? "border-[#2A2623] ring-2 ring-[#C84B50]/35 shadow-md bg-white dark:bg-slate-900"
                : isTechGreen
                  ? "border-[#76B900] ring-2 ring-[#76B900]/35 shadow-md bg-white dark:bg-slate-900"
                  : isCouture
                    ? "border-[#C8B28A] ring-2 ring-[#C8B28A]/35 shadow-md bg-white dark:bg-slate-900"
                    : isOrbital
                      ? "border-[#38BDF8] ring-2 ring-[#38BDF8]/35 shadow-md bg-white dark:bg-slate-900"
                      : isMission
                        ? "border-[#C8A96E] ring-2 ring-[#E03C31]/35 shadow-md bg-white dark:bg-slate-900"
                        : isGenZ
                          ? "border-[#111118] ring-2 ring-[#A88BFA]/60 shadow-md bg-white dark:bg-slate-900"
                          : "border-violet-600 ring-2 ring-violet-600/30 shadow-md bg-white dark:bg-slate-900"
          : "border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/80 hover:border-slate-300 dark:hover:border-slate-700"
      )}
    >
      {/* Miniature Visual Preview Canvas */}
      {isNothing ? (
        <div className="relative h-34 w-full p-3.5 flex flex-col justify-between overflow-hidden bg-white text-neutral-900 [background-image:radial-gradient(#d1d5db_1px,transparent_1px)] [background-size:8px_8px] border-b border-slate-100 dark:border-slate-800">
          {/* Subtle curved arc in top right */}
          <div className="absolute -top-5 -right-5 w-20 h-20 rounded-full border border-slate-300/80 pointer-events-none" />

          {/* Quarter circle dark shape with dot grid in bottom-left */}
          <div className="absolute -bottom-2 -left-2 w-12 h-12 bg-neutral-950 rounded-tr-full pointer-events-none overflow-hidden p-1.5">
            <div className="w-full h-full [background-image:radial-gradient(rgba(255,255,255,0.45)_1px,transparent_1px)] [background-size:4px_4px]" />
          </div>
          <div className="absolute bottom-1 left-11 w-6 h-6 [background-image:radial-gradient(rgba(0,0,0,0.3)_1px,transparent_1px)] [background-size:4px_4px] pointer-events-none" />

          {/* Top bar: Check circle + bars + Tech badge */}
          <div className="flex items-center justify-between gap-1 z-10">
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-4 rounded-full bg-neutral-950 text-white flex items-center justify-center shadow-xs">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </div>
              <div className="h-1.5 w-6 rounded-full bg-neutral-950" />
              <div className="h-1.5 w-5 rounded-full bg-neutral-300" />
            </div>
            <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border border-neutral-900 text-neutral-900 bg-white/95 shadow-2xs">
              Tech
            </span>
          </div>

          {/* Miniature Question Card Container */}
          <div className="p-2 rounded-lg border border-neutral-900 bg-white shadow-2xs z-10 transition-transform duration-200 group-hover:scale-[1.02] space-y-1">
            <div className="flex items-center gap-1.5 mb-1">
              <div className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
              <div className="h-1.5 w-20 rounded bg-neutral-950" />
            </div>
            <div className="h-2.5 w-full rounded border border-neutral-300 bg-neutral-50/50" />
            <div className="h-2.5 w-full rounded border border-neutral-300 bg-neutral-50/50" />
          </div>

          {/* Color Palette Dots (Red, Gray, Outline) */}
          <div className="flex items-center gap-1 z-10 self-end">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 shadow-2xs" />
            <span className="w-2.5 h-2.5 rounded-full bg-neutral-400 shadow-2xs" />
            <span className="w-2.5 h-2.5 rounded-full border border-neutral-400 bg-white shadow-2xs" />
          </div>
        </div>
      ) : isCartoon ? (
        <div className="relative h-34 w-full p-3.5 flex flex-col justify-between overflow-hidden bg-[#101426] text-[#111318] [background-image:radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:10px_10px] border-b-2 border-[#111318]">
          {/* Top bar: Selection check + Toon pill */}
          <div className="flex items-center justify-between gap-1 z-10">
            <div className="flex items-center gap-1.5">
              {isSelected ? (
                <div className="w-4 h-4 rounded-[4px] bg-[#00AEEF] border-2 border-[#111318] text-white flex items-center justify-center shadow-[1.5px_1.5px_0px_#111318]">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              ) : (
                <div className="w-2.5 h-2.5 rounded-[3px] bg-[#FFD400] border border-[#111318]" />
              )}
              <div className="h-1.5 w-6 rounded-full bg-white/85" />
              <div className="h-1.5 w-4 rounded-full bg-[#00AEEF]" />
            </div>
            <span className="text-[9px] font-extrabold uppercase tracking-[0.06em] px-2 py-0.5 rounded-[5px] border-2 border-[#111318] text-[#111318] bg-[#FFD400] shadow-[2px_2px_0px_#111318]">
              Toon
            </span>
          </div>

          {/* Miniature Cartoon Broadcast Card + Mascot */}
          <div className="relative rounded-[8px] border-2 border-[#111318] bg-[#FFFDF7] shadow-[3px_3px_0px_#111318] z-10 transition-transform duration-200 group-hover:scale-[1.02] overflow-hidden">
            {/* Cyan / Yellow Broadcast Strip */}
            <div className="h-[6px] w-full border-b-[1.5px] border-[#111318] [background-image:repeating-linear-gradient(90deg,#00AEEF_0_12px,#FFD400_12px_24px)]" />
            <div className="p-2 pr-8 space-y-1 relative">
              <div className="flex items-center gap-1.5 mb-0.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#FF3B7F] shrink-0" />
                <div className="h-1.5 w-16 rounded-full bg-[#111318]" />
              </div>
              <div className="h-2.5 w-full rounded-[4px] border-[1.5px] border-[#111318] bg-[#FFF2B2]" />
              <div className="h-2.5 w-3/4 rounded-[4px] border-[1.5px] border-[#111318] bg-[#00AEEF]" />
              <CartoonMascot className="w-7 h-7 absolute right-1 bottom-1" />
            </div>
          </div>

          {/* 4-Color Broadcast Swatches */}
          <div className="flex items-center gap-1 z-10 self-end">
            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#101426] border border-white/40" />
            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#00AEEF] border border-[#111318]" />
            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#FFD400] border border-[#111318]" />
            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#FF3B7F] border border-[#111318]" />
          </div>
        </div>
      ) : isVintage ? (
        <div className="relative h-34 w-full p-3.5 flex flex-col justify-between overflow-hidden bg-[#DFCCA8] text-[#1A1A1A] border-b border-[#8B857F]">
          {/* Subtle diagonal halftone corner accent */}
          <div className="absolute -bottom-3 -right-3 w-16 h-16 [background-image:radial-gradient(#8B857F_1px,transparent_1px)] [background-size:5px_5px] opacity-40 pointer-events-none" />

          {/* Top bar: Check square + title bar + Retro badge */}
          <div className="flex items-center justify-between gap-1 z-10">
            <div className="flex items-center gap-1.5">
              {isSelected ? (
                <div className="w-4 h-4 bg-[#C84B50] border border-[#2A2623] text-white flex items-center justify-center shadow-[1.5px_1.5px_0px_#2A2623] rounded-none">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              ) : (
                <div className="w-2.5 h-2.5 bg-[#6F9CD0] border border-[#2A2623] rounded-none" />
              )}
              <div className="h-1.5 w-6 bg-[#2A2623]" />
              <div className="h-1.5 w-4 bg-[#8B857F]" />
            </div>
            <span className="text-[9px] font-bold uppercase tracking-[0.08em] px-2 py-0.5 border border-[#2A2623] text-[#1A1A1A] bg-[#FCF6F0] shadow-[2px_2px_0px_#2A2623] rounded-none">
              Retro
            </span>
          </div>

          {/* Miniature Editorial Form Card with split red/blue bar & blue highlight box */}
          <div className="relative border border-[#8B857F] bg-[#FCF6F0] shadow-[3px_3px_0px_#2A2623] rounded-none z-10 transition-transform duration-200 group-hover:scale-[1.02] overflow-hidden">
            {/* Split Red / Blue top accent bar */}
            <div className="h-1 w-full flex">
              <div className="h-full w-1/2 bg-[#C84B50]" />
              <div className="h-full w-1/2 bg-[#6F9CD0]" />
            </div>
            <div className="p-2 space-y-1.5">
              <div className="flex items-center gap-1">
                <span className="inline-block bg-[#6F9CD0] text-white text-[7px] font-extrabold px-1 py-0.2 shadow-[1.5px_1.5px_0px_#2A2623] leading-tight">
                  Retro
                </span>
                <div className="h-1.5 w-14 bg-[#1A1A1A]" />
              </div>
              <div className="h-2.5 w-full border border-[#2A2623] bg-white shadow-[1.5px_1.5px_0px_#2A2623]" />
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 border border-[#2A2623] bg-[#6F9CD0] shrink-0" />
                <div className="h-1.5 w-16 bg-[#3B3734]/70" />
              </div>
            </div>
          </div>

          {/* 4-Color Retro Swatch Squares */}
          <div className="flex items-center gap-1 z-10 self-end">
            <span className="w-2.5 h-2.5 bg-[#DFCCA8] border border-[#2A2623] rounded-none" />
            <span className="w-2.5 h-2.5 bg-[#FCF6F0] border border-[#2A2623] rounded-none" />
            <span className="w-2.5 h-2.5 bg-[#6F9CD0] border border-[#2A2623] rounded-none" />
            <span className="w-2.5 h-2.5 bg-[#C84B50] border border-[#2A2623] rounded-none" />
          </div>
        </div>
      ) : isTechGreen ? (
        <div className="relative h-34 w-full p-3.5 flex flex-col justify-between overflow-hidden bg-[#0A0A0A] text-white [background-image:linear-gradient(to_right,rgba(118,185,0,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(118,185,0,0.08)_1px,transparent_1px)] [background-size:12px_12px] border-b border-[#2A2A2A]">
          {/* Subtle circuit glow corner */}
          <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full bg-[#76B900]/15 blur-xl pointer-events-none" />

          {/* Top bar: check + Dev badge */}
          <div className="flex items-center justify-between gap-1 z-10">
            <div className="flex items-center gap-1.5">
              {isSelected ? (
                <div className="w-4 h-4 bg-[#76B900] text-black flex items-center justify-center rounded-[2px]">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              ) : (
                <div className="w-2.5 h-2.5 bg-[#76B900] rounded-[2px]" />
              )}
              <div className="h-1.5 w-8 bg-white/90 rounded-[1px]" />
              <div className="h-1.5 w-4 bg-[#2A2A2A] rounded-[1px]" />
            </div>
            <span className="text-[9px] font-bold uppercase tracking-[0.08em] px-2 py-0.5 border border-[#76B900]/50 text-[#76B900] bg-[#141414] rounded-[2px]">
              Dev
            </span>
          </div>

          {/* Miniature Developer Console Card */}
          <div className="relative border border-[#2A2A2A] bg-[#141414] rounded-[2px] z-10 transition-transform duration-200 group-hover:scale-[1.02] overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.6)]">
            <div className="h-[3px] w-full bg-[#76B900]" />
            <div className="p-2 space-y-1.5">
              <div className="h-1.5 w-20 bg-white rounded-[1px]" />
              <div className="h-2.5 w-full border border-[#76B900]/70 bg-[#1E1E1E] rounded-[2px] shadow-[0_0_6px_rgba(118,185,0,0.25)]" />
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-[2px] bg-[#76B900] shrink-0" />
                <div className="h-1.5 w-14 bg-[#A0A0A0]/70 rounded-[1px]" />
              </div>
            </div>
          </div>

          {/* 4-Color Swatch Squares */}
          <div className="flex items-center gap-1 z-10 self-end">
            <span className="w-2.5 h-2.5 bg-[#0A0A0A] border border-[#2A2A2A] rounded-[2px]" />
            <span className="w-2.5 h-2.5 bg-[#141414] border border-[#2A2A2A] rounded-[2px]" />
            <span className="w-2.5 h-2.5 bg-[#2A2A2A] border border-[#3a3a3a] rounded-[2px]" />
            <span className="w-2.5 h-2.5 bg-[#76B900] rounded-[2px]" />
          </div>
        </div>
      ) : isCouture ? (
        <div className="relative h-34 w-full p-3.5 flex flex-col justify-between overflow-hidden bg-[#070707] text-[#F7F0EA] border-b border-[#3D362C]">
          {/* Subtle gold ambient glow */}
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-28 h-16 rounded-full bg-[#C8B28A]/10 blur-xl pointer-events-none" />

          {/* Top bar: Check + Luxury badge */}
          <div className="flex items-center justify-between gap-1 z-10">
            <div className="flex items-center gap-1.5">
              {isSelected ? (
                <div className="w-4 h-4 bg-[#C8B28A] text-[#0D0D0D] flex items-center justify-center rounded-[2px]">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              ) : (
                <div className="w-2 h-2 rotate-45 border border-[#C8B28A]" />
              )}
              <span className="text-[8px] font-semibold tracking-[0.18em] uppercase text-[#C8B28A]/85">
                Atelier
              </span>
            </div>
            <span className="text-[8px] font-semibold uppercase tracking-[0.14em] px-2 py-0.5 border border-[#C8B28A]/50 text-[#C8B28A] bg-[#111111] rounded-[2px]">
              Luxury
            </span>
          </div>

          {/* Miniature Gold-Framed Couture Card */}
          <div className="relative border border-[#C8B28A]/75 bg-[#111111] rounded-[2px] p-2 z-10 transition-transform duration-200 group-hover:scale-[1.02] space-y-1.5 text-center shadow-[0_8px_24px_rgba(0,0,0,0.85)]">
            <div className="font-[var(--font-playfair),Playfair_Display,serif] text-[10px] text-[#F7F0EA] tracking-wide leading-tight">
              Atelier Couture
            </div>
            <div className="h-px w-10 mx-auto bg-[#C8B28A]/60" />
            <div className="h-2.5 w-full border border-[#3D362C] bg-[#191817] rounded-[2px]" />
            <div className="h-2.5 w-14 mx-auto bg-[#F7F0EA] rounded-[2px]" />
          </div>

          {/* 4-Color Couture Swatch Squares */}
          <div className="flex items-center gap-1 z-10 self-end">
            <span className="w-2.5 h-2.5 bg-[#070707] border border-[#3D362C] rounded-[2px]" />
            <span className="w-2.5 h-2.5 bg-[#111111] border border-[#3D362C] rounded-[2px]" />
            <span className="w-2.5 h-2.5 bg-[#C8B28A] rounded-[2px]" />
            <span className="w-2.5 h-2.5 bg-[#F7F0EA] rounded-[2px]" />
          </div>
        </div>
      ) : isOrbital ? (
        <div className="relative h-34 w-full p-3.5 flex flex-col justify-between overflow-hidden bg-[#030712] text-[#F8FAFC] [background-image:radial-gradient(circle_at_18%_10%,rgba(56,189,248,0.22),transparent_45%),radial-gradient(circle_at_85%_88%,rgba(167,139,250,0.2),transparent_48%)] border-b border-slate-400/20">
          {/* Subtle orbital ring */}
          <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full border border-[#38BDF8]/25 pointer-events-none" />
          <div className="absolute top-3 right-8 w-1 h-1 rounded-full bg-[#F8FAFC]/80 pointer-events-none" />

          {/* Top bar: Check + Orbital pill */}
          <div className="flex items-center justify-between gap-1 z-10">
            <div className="flex items-center gap-1.5">
              {isSelected ? (
                <div className="w-4 h-4 bg-[#38BDF8] text-[#030712] flex items-center justify-center rounded-[4px]">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              ) : (
                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-[#38BDF8] to-[#A78BFA]" />
              )}
              <span className="text-[8px] font-mono font-semibold tracking-[0.12em] uppercase text-[#94A3B8]">
                Orbit
              </span>
            </div>
            <span className="text-[8px] font-mono font-semibold uppercase tracking-[0.1em] px-2 py-0.5 border border-[#38BDF8]/40 text-[#38BDF8] bg-[#0F172A]/80 rounded-[6px]">
              Orbital
            </span>
          </div>

          {/* Miniature Glassmorphic Orbital Card */}
          <div className="relative border border-slate-400/20 bg-[#0F172A]/75 backdrop-blur-md rounded-[6px] z-10 transition-transform duration-200 group-hover:scale-[1.02] overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
            <div className="h-[2.5px] w-full bg-gradient-to-r from-[#38BDF8] to-[#A78BFA]" />
            <div className="p-2 space-y-1.5">
              <div className="h-1.5 w-20 bg-[#F8FAFC] rounded-[2px]" />
              <div className="h-2.5 w-full border border-[#38BDF8]/60 bg-[#1E293B]/80 rounded-[4px] shadow-[0_0_8px_rgba(56,189,248,0.22)]" />
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-[3px] bg-[#38BDF8] shrink-0" />
                <div className="h-1.5 w-14 bg-[#94A3B8]/60 rounded-[2px]" />
              </div>
            </div>
          </div>

          {/* 4-Color Orbital Swatches */}
          <div className="flex items-center gap-1 z-10 self-end">
            <span className="w-2.5 h-2.5 bg-[#030712] border border-slate-600 rounded-[3px]" />
            <span className="w-2.5 h-2.5 bg-[#0F172A] border border-slate-600 rounded-[3px]" />
            <span className="w-2.5 h-2.5 bg-[#38BDF8] rounded-[3px]" />
            <span className="w-2.5 h-2.5 bg-[#A78BFA] rounded-[3px]" />
          </div>
        </div>
      ) : isMission ? (
        <div className="relative h-34 w-full p-3.5 flex flex-col justify-between overflow-hidden bg-[#0B0D10] text-[#F8FAFC] [background-image:radial-gradient(circle_at_85%_15%,rgba(200,169,110,0.18),transparent_48%),radial-gradient(circle_at_15%_85%,rgba(224,60,49,0.14),transparent_50%)] border-b border-[#262B33]">
          {/* Top bar: Check + Mission pill */}
          <div className="flex items-center justify-between gap-1 z-10">
            <div className="flex items-center gap-1.5">
              {isSelected ? (
                <div className="w-4 h-4 bg-[#E03C31] text-white flex items-center justify-center rounded-[2px]">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              ) : (
                <div className="w-2.5 h-2.5 bg-[#E03C31] rounded-[2px]" />
              )}
              <span className="text-[8px] font-bold tracking-[0.12em] uppercase text-[#C8A96E]">
                Agency
              </span>
            </div>
            <span className="text-[8px] font-bold uppercase tracking-[0.12em] px-2 py-0.5 bg-[#E03C31] text-white rounded-[2px]">
              Mission
            </span>
          </div>

          {/* Miniature Mission Control Card */}
          <div className="relative border border-[#262B33] bg-[#12161C] rounded-[4px] z-10 transition-transform duration-200 group-hover:scale-[1.02] overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
            <div className="h-[2px] w-full bg-[#C8A96E]" />
            <div className="p-2 space-y-1.5">
              <div className="h-1.5 w-20 bg-[#F8FAFC] rounded-[2px]" />
              <div className="h-2.5 w-full border border-[#C8A96E]/60 bg-[#191F27] rounded-[3px]" />
              <div className="flex items-center justify-between">
                <div className="h-2.5 w-14 bg-[#E03C31] rounded-[2px]" />
                <div className="w-2 h-2 bg-[#C8A96E] rounded-[1px]" />
              </div>
            </div>
          </div>

          {/* 4-Color Mission Swatches */}
          <div className="flex items-center gap-1 z-10 self-end">
            <span className="w-2.5 h-2.5 bg-[#0B0D10] border border-[#262B33] rounded-[2px]" />
            <span className="w-2.5 h-2.5 bg-[#12161C] border border-[#262B33] rounded-[2px]" />
            <span className="w-2.5 h-2.5 bg-[#C8A96E] rounded-[2px]" />
            <span className="w-2.5 h-2.5 bg-[#E03C31] rounded-[2px]" />
          </div>
        </div>
      ) : isGenZ ? (
        <div className="relative h-34 w-full p-3.5 flex flex-col justify-between overflow-hidden bg-[#F4FA00] text-[#111118] border-b-2 border-[#111118]">
          {/* Top bar: Check + Tilted Drop pill */}
          <div className="flex items-center justify-between gap-1 z-10">
            <div className="flex items-center gap-1.5">
              {isSelected ? (
                <div className="w-4 h-4 bg-[#111118] text-white flex items-center justify-center rounded-full shadow-[1.5px_1.5px_0px_#A88BFA]">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              ) : (
                <div className="w-2.5 h-2.5 bg-[#FF85C0] border border-[#111118] rounded-full" />
              )}
              <div className="h-1.5 w-6 bg-[#111118] rounded-full" />
              <div className="h-1.5 w-4 bg-[#FF7A6B] rounded-full border border-[#111118]" />
            </div>
            <span className="text-[9px] font-extrabold uppercase tracking-[0.08em] px-2 py-0.5 bg-[#2D9A5D] text-white border-2 border-[#111118] rounded-full -rotate-2 shadow-[2px_2px_0px_#111118]">
              Drop
            </span>
          </div>

          {/* Miniature Lavender & White Sticker Card */}
          <div className="relative border-2 border-[#111118] bg-white rounded-[12px] shadow-[3px_3px_0px_#111118] z-10 transition-transform duration-200 group-hover:scale-[1.02] overflow-hidden">
            <div className="bg-[#C4C8FF] px-2 py-1 border-b-2 border-[#111118] flex items-center justify-between">
              <div className="h-1.5 w-14 bg-[#111118] rounded-full" />
              <div className="w-2 h-2 rounded-full bg-[#FF7A6B] border border-[#111118]" />
            </div>
            <div className="p-2 space-y-1.5">
              <div className="h-2.5 w-full border-[1.5px] border-[#111118] bg-[#FFFDF2] rounded-[6px]" />
              <div className="h-2.5 w-14 bg-[#111118] rounded-[6px] shadow-[2px_2px_0px_#A88BFA]" />
            </div>
          </div>

          {/* 4-Color Streetwear Swatches */}
          <div className="flex items-center gap-1 z-10 self-end">
            <span className="w-2.5 h-2.5 bg-[#F4FA00] border border-[#111118] rounded-full" />
            <span className="w-2.5 h-2.5 bg-[#111118] rounded-full" />
            <span className="w-2.5 h-2.5 bg-[#A88BFA] border border-[#111118] rounded-full" />
            <span className="w-2.5 h-2.5 bg-[#FF7A6B] border border-[#111118] rounded-full" />
          </div>
        </div>
      ) : (
        <div
          className={cn(
            "relative h-32 w-full p-3.5 flex flex-col justify-between overflow-hidden bg-gradient-to-br",
            preset.gradientClass
          )}
        >
          {/* Subtle decorative pattern element */}
          <div className="absolute inset-0 opacity-15 pointer-events-none">
            {preset.decorativeStyle === "tech" && (
              <div className="absolute right-2 top-2 font-mono text-[9px] text-cyan-300/40 select-none">
                // 01010
              </div>
            )}
            {preset.decorativeStyle === "royal" && (
              <div className="absolute right-2 bottom-2 w-12 h-12 rotate-45 border border-amber-400/30" />
            )}
          </div>

          {/* Top bar of miniature: Mock Form Title + Category Badge */}
          <div className="flex items-center justify-between gap-1 z-10">
            <div className="h-2 w-14 rounded-full bg-current opacity-30" />
            <span
              className={cn(
                "text-[9px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-xs",
                preset.badgeClass
              )}
            >
              {preset.badgeLabel || preset.category}
            </span>
          </div>

          {/* Miniature Question Card Container */}
          <div
            className={cn(
              "p-2 rounded-lg border shadow-xs z-10 transition-transform duration-200 group-hover:scale-[1.02]",
              preset.cardClass
            )}
          >
            <div className="flex items-center gap-1.5 mb-1.5">
              <div
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: preset.accentColor }}
              />
              <div className="h-1.5 w-20 rounded bg-current opacity-30" />
            </div>
            {/* Simulated input bar */}
            <div className="h-3 w-full rounded border border-current/10 bg-current/5 flex items-center px-1">
              <div className="h-1 w-10 rounded bg-current opacity-20" />
            </div>
          </div>

          {/* Color Palette Dots (Bottom Right of miniature) */}
          <div className="flex items-center gap-1 z-10 self-end">
            {preset.previewColors.map((color, idx) => (
              <span
                key={idx}
                className="w-2.5 h-2.5 rounded-full border border-black/10 dark:border-white/20 shadow-xs"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>

          {/* Selected Checkmark Badge */}
          {isSelected && (
            <div className="absolute top-2.5 left-2.5 z-20 w-6 h-6 rounded-full bg-violet-600 text-white flex items-center justify-center shadow-md animate-in fade-in zoom-in-75">
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            </div>
          )}
        </div>
      )}

      {/* Card Info Footer */}
      <div className="p-3.5 flex flex-col justify-between flex-1">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {preset.name}
            </h4>
            {isSelected && (
              isNothing ? (
                <span className="text-[11px] font-bold text-red-600 bg-red-50 dark:bg-red-950/60 dark:text-red-400 px-2 py-0.5 rounded-full border border-red-200/60 shrink-0">
                  Active
                </span>
              ) : isCartoon ? (
                <span className="text-[9px] font-extrabold uppercase tracking-[0.06em] text-[#111318] bg-[#FFD400] px-2 py-0.5 rounded-[5px] border-2 border-[#111318] shadow-[1.5px_1.5px_0px_#111318] shrink-0">
                  Active
                </span>
              ) : isVintage ? (
                <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-white bg-[#C84B50] px-2 py-0.5 border border-[#2A2623] rounded-none shrink-0 shadow-[1.5px_1.5px_0px_#2A2623]">
                  Active
                </span>
              ) : isTechGreen ? (
                <span className="text-[10px] font-extrabold uppercase tracking-[0.06em] text-black bg-[#76B900] px-2 py-0.5 rounded-[2px] shrink-0">
                  Active
                </span>
              ) : isCouture ? (
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#0D0D0D] bg-[#F7F0EA] border border-[#C8B28A] px-2 py-0.5 rounded-[2px] shrink-0">
                  Active
                </span>
              ) : isOrbital ? (
                <span className="text-[9px] font-mono font-bold uppercase tracking-[0.1em] text-[#030712] bg-[#38BDF8] px-2 py-0.5 rounded-[4px] shrink-0">
                  Active
                </span>
              ) : isMission ? (
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-white bg-[#E03C31] px-2 py-0.5 rounded-[2px] shrink-0">
                  Active
                </span>
              ) : isGenZ ? (
                <span className="text-[9px] font-extrabold uppercase tracking-[0.08em] text-white bg-[#111118] px-2 py-0.5 rounded-full shadow-[1.5px_1.5px_0px_#A88BFA] shrink-0">
                  Active
                </span>
              ) : (
                <span className="text-[11px] font-bold text-violet-600 dark:text-violet-400 shrink-0">
                  Active
                </span>
              )
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
            {preset.description}
          </p>
        </div>
      </div>
    </button>
  );
}
