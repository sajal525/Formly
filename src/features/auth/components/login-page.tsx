import React from "react";
import { LoginHeader } from "./login-header";
import { LoginHero } from "./login-hero";
import { LoginForm } from "./login-form";

export function LoginPage() {
  return (
    <div className="relative min-h-screen w-full flex flex-col overflow-x-hidden bg-[#FAFAFA] dark:bg-[#090A0B] text-zinc-900 dark:text-zinc-100 transition-colors">
      {/* Header */}
      <LoginHeader />

      {/* Main Content Area: Split 2-Column Desktop / 1-Column Mobile */}
      <main className="flex-1 w-full px-4 sm:px-8 md:px-12 lg:px-14 xl:px-16 2xl:px-20 pt-4 pb-8 sm:pt-6 sm:pb-12 flex items-center justify-center">
        <div className="w-full max-w-6xl xl:max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
          {/* Left Column: Hero Content & Artwork */}
          <div className="lg:col-span-6 xl:col-span-7">
            <LoginHero />
          </div>

          {/* Right Column: Sign-in Card */}
          <div className="lg:col-span-6 xl:col-span-5 flex justify-center lg:justify-end items-center">
            <LoginForm />
          </div>
        </div>
      </main>
    </div>
  );
}
