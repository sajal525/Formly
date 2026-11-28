import React from "react";
import Link from "next/link";
import { FormlyLogo } from "@/components/branding/formly-logo";
import { ThemeToggle } from "@/components/branding/theme-toggle";

export function LoginHeader() {
  return (
    <header className="w-full px-4 sm:px-8 md:px-12 lg:px-14 xl:px-16 2xl:px-20 h-14 sm:h-16 flex items-center justify-between z-20 relative shrink-0">
      {/* Brand Logo */}
      <Link
        href="/"
        className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#563BFA] rounded-xl"
        aria-label="Formly home"
      >
        <FormlyLogo size="md" />
      </Link>

      {/* Right Controls: Theme Toggle */}
      <div className="flex items-center gap-3">
        <ThemeToggle />
      </div>
    </header>
  );
}
