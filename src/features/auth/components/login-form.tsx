"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Lock, Eye, EyeOff, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { FormlyLogo } from "@/components/branding/formly-logo";
import { loginSchema, type LoginFormData } from "../schemas/login-schema";
import { cn } from "@/lib/utils";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setSubmitError(null);

    try {
      const response = await authClient.signIn.username({
        username: data.username.trim(),
        password: data.password,
        rememberMe: data.rememberMe,
      });

      if (response.error) {
        setSubmitError("Username or password is incorrect");
        return;
      }

      // Successful sign in -> navigate to protected dashboard
      window.location.href = "/dashboard";
    } catch (err) {
      console.error("Sign in error:", err);
      setSubmitError("Username or password is incorrect");
    }
  };

  return (
    <div className="w-full max-w-[410px] lg:max-w-[430px] xl:max-w-[460px] 2xl:max-w-[480px] mx-auto bg-white dark:bg-[#121417] rounded-xl p-6 sm:p-7 xl:p-8 border border-[#E5E7EB] dark:border-[#27272A] shadow-sm transition-colors">
      {/* Brand Header */}
      <div className="flex flex-col items-center text-center mb-4 sm:mb-5">
        <FormlyLogo size="md" className="mb-2 sm:mb-3" />
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
          Welcome back
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
          Sign in to your account
        </p>
      </div>

      {/* Generic Error Banner if submitted */}
      {submitError && (
        <div
          role="alert"
          aria-live="polite"
          className="mb-3.5 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-200"
        >
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Form Fields */}
      <form onSubmit={handleSubmit(onSubmit)} method="POST" noValidate className="space-y-3 sm:space-y-3.5">
        {/* Username Field */}
        <div className="space-y-1">
          <label
            htmlFor="username-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Username
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-slate-400 dark:text-slate-500 pointer-events-none">
              <User className="w-4 h-4" />
            </span>
            <input
              id="username-input"
              type="text"
              autoComplete="username"
              placeholder="Username"
              disabled={isSubmitting}
              {...register("username")}
              className={cn(
                "w-full h-10 pl-10 pr-3.5 rounded-lg text-sm bg-zinc-50 dark:bg-[#181B20] text-zinc-900 dark:text-zinc-100",
                "border border-[#E5E7EB] dark:border-[#27272A] placeholder:text-zinc-400 dark:placeholder:text-zinc-500",
                "focus:outline-none focus:border-[#563BFA] focus:ring-1 focus:ring-[#563BFA] transition-colors",
                errors.username && "border-rose-500 focus:border-rose-500 focus:ring-rose-500"
              )}
            />
          </div>
          {errors.username && (
            <p className="text-[11px] text-rose-500 dark:text-rose-400 font-medium pl-1">
              {errors.username.message}
            </p>
          )}
        </div>

        {/* Password Field */}
        <div className="space-y-1">
          <label
            htmlFor="password-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Password
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-slate-400 dark:text-slate-500 pointer-events-none">
              <Lock className="w-4 h-4" />
            </span>
            <input
              id="password-input"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Password"
              disabled={isSubmitting}
              {...register("password")}
              className={cn(
                "w-full h-10 pl-10 pr-10 rounded-lg text-sm bg-zinc-50 dark:bg-[#181B20] text-zinc-900 dark:text-zinc-100",
                "border border-[#E5E7EB] dark:border-[#27272A] placeholder:text-zinc-400 dark:placeholder:text-zinc-500",
                "focus:outline-none focus:border-[#563BFA] focus:ring-1 focus:ring-[#563BFA] transition-colors",
                errors.password && "border-rose-500 focus:border-rose-500 focus:ring-rose-500"
              )}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors p-1 rounded-md focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#563BFA] cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-[11px] text-rose-500 dark:text-rose-400 font-medium pl-1">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Remember Me & Forgot Password Row */}
        <div className="flex items-center justify-between pt-0.5 pb-0.5 text-xs">
          <label className="flex items-center gap-2 cursor-pointer select-none text-zinc-600 dark:text-zinc-400 font-medium">
            <input
              type="checkbox"
              {...register("rememberMe")}
              className="w-3.5 h-3.5 rounded text-[#563BFA] focus:ring-[#563BFA] border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 accent-[#563BFA]"
            />
            <span className="text-[11px] sm:text-xs">Remember me</span>
          </label>

          {/* Forgot password placeholder */}
          <span
            className="text-[11px] sm:text-xs text-[#563BFA] dark:text-violet-400 font-medium hover:underline cursor-pointer"
            onClick={() =>
              alert("Password recovery will be enabled once verified account recovery is configured.")
            }
          >
            Forgot password?
          </span>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            "w-full h-10 rounded-lg font-medium text-xs text-white flex items-center justify-center gap-2",
            "bg-[#563BFA] hover:bg-[#4830D9] transition-colors cursor-pointer",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#563BFA] disabled:opacity-60 disabled:cursor-not-allowed"
          )}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Sign in</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Account Creation Prompt */}
      <div className="mt-5 pt-4 border-t border-[#E5E7EB] dark:border-[#27272A] text-center text-xs text-zinc-500 dark:text-zinc-400">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-medium text-[#563BFA] dark:text-violet-400 hover:underline inline-block transition-colors"
        >
          Create one
        </Link>
      </div>
    </div>
  );
}
