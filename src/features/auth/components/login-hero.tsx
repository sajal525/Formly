import React from "react";
import { HeroIllustration } from "./hero-illustration";

export function LoginHero() {
  return (
    <section className="flex flex-col items-center text-center lg:items-start lg:text-left justify-center space-y-6 lg:space-y-7">
      {/* Top Badge, Headline & Description */}
      <div className="space-y-3 sm:space-y-4 max-w-xl">
        {/* Pill Badge */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#27272A]">
          <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
            Build Forms, Your Way
          </span>
        </div>

        {/* Headline */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-[52px] font-bold tracking-tight leading-[1.08] text-zinc-900 dark:text-zinc-100">
          Create. Share.{" "}
          <span className="block mt-0.5 text-[#563BFA]">
            Collect.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
          Formly helps you create beautiful forms with powerful features, unique themes, and an easy
          AI-powered format. Perfect for students, teachers, teams and everyone.
        </p>
      </div>

      {/* Hero Artwork */}
      <div className="hidden sm:flex w-full justify-center lg:justify-start lg:pl-2">
        <HeroIllustration />
      </div>
    </section>
  );
}
