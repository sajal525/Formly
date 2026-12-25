"use client";

import React from "react";
import Link from "next/link";
import { FileText, Users, Eye, Clock, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardStatsProps {
  stats: {
    totalForms: number;
    draftForms: number;
    activeForms: number;
    totalResponses: number;
    totalViews: number;
  };
  isLoading?: boolean;
}

export function DashboardStats({ stats, isLoading = false }: DashboardStatsProps) {
  const formatCompactNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    }
    return num.toString();
  };

  const conversionRate =
    stats.totalViews > 0
      ? ((stats.totalResponses / stats.totalViews) * 100).toFixed(1)
      : null;

  const activeRate =
    stats.totalForms > 0
      ? Math.round((stats.activeForms / stats.totalForms) * 100)
      : null;

  const cards = [
    {
      title: "Total Forms",
      value: stats.totalForms,
      formattedValue: formatCompactNumber(stats.totalForms),
      label: "All created forms",
      pill: stats.draftForms > 0 ? `${stats.draftForms} draft` : null,
      icon: FileText,
      href: "/my-forms",
      bgClass: "bg-[var(--kpi-forms-bg,#F5F2FF)] dark:bg-[#1A1829]",
      borderClass: "border-[var(--kpi-forms-border,#E5DEFF)] dark:border-[#2C2849] hover:border-[#C4B5FD] dark:hover:border-[#3D3766]",
      iconBg: "bg-[#EDE8FF] dark:bg-[#2C2652]",
      iconColor: "text-[var(--kpi-forms-accent,#6D28D9)] dark:text-[#A798FF]",
      pillClass: "bg-[#6D28D9]/10 text-[#6D28D9] dark:bg-[#6D28D9]/20 dark:text-[#C4B5FD]",
      waveColor: "text-[#6D28D9]",
    },
    {
      title: "Total Responses",
      value: stats.totalResponses,
      formattedValue: formatCompactNumber(stats.totalResponses),
      label: "Across all forms",
      pill: conversionRate ? `${conversionRate}% conv.` : null,
      icon: Users,
      href: "/responses",
      bgClass: "bg-[var(--kpi-responses-bg,#EEF5FF)] dark:bg-[#122238]",
      borderClass: "border-[var(--kpi-responses-border,#D6E6FF)] dark:border-[#1E375A] hover:border-[#93C5FD] dark:hover:border-[#2B4B77]",
      iconBg: "bg-[#DCEBFF] dark:bg-[#1A3860]",
      iconColor: "text-[var(--kpi-responses-accent,#2563EB)] dark:text-[#60A5FA]",
      pillClass: "bg-[#2563EB]/10 text-[#2563EB] dark:bg-[#2563EB]/20 dark:text-[#93C5FD]",
      waveColor: "text-[#2563EB]",
    },
    {
      title: "Total Views",
      value: stats.totalViews,
      formattedValue: formatCompactNumber(stats.totalViews),
      label: "Total sessions",
      pill: null,
      icon: Eye,
      href: "/analytics",
      bgClass: "bg-[var(--kpi-views-bg,#FFF1F5)] dark:bg-[#2D1622]",
      borderClass: "border-[var(--kpi-views-border,#FFD6E3)] dark:border-[#4B1E34] hover:border-[#FDA4AF] dark:hover:border-[#602341]",
      iconBg: "bg-[#FFE0EB] dark:bg-[#481E32]",
      iconColor: "text-[var(--kpi-views-accent,#E11D48)] dark:text-[#FB7185]",
      pillClass: "bg-[#E11D48]/10 text-[#E11D48] dark:bg-[#E11D48]/20 dark:text-[#FDA4AF]",
      waveColor: "text-[#E11D48]",
    },
    {
      title: "Active Forms",
      value: stats.activeForms,
      formattedValue: formatCompactNumber(stats.activeForms),
      label: `${stats.activeForms} out of ${stats.totalForms}`,
      pill: activeRate !== null ? `${activeRate}% live` : null,
      icon: Clock,
      href: "/my-forms?status=published",
      bgClass: "bg-[var(--kpi-active-bg,#FFF8EB)] dark:bg-[#2A2012]",
      borderClass: "border-[var(--kpi-active-border,#FDE6B8)] dark:border-[#463318] hover:border-[#FCD34D] dark:hover:border-[#5C431F]",
      iconBg: "bg-[#FEEEC8] dark:bg-[#463318]",
      iconColor: "text-[var(--kpi-active-accent,#D97706)] dark:text-[#FBBF24]",
      pillClass: "bg-[#D97706]/10 text-[#B45309] dark:bg-[#D97706]/20 dark:text-[#FCD34D]",
      waveColor: "text-[#D97706]",
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 lg:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-[var(--border-subtle)] dark:border-zinc-800 animate-pulse flex items-center justify-between"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800" />
              <div className="space-y-1.5">
                <div className="w-16 h-3 rounded bg-zinc-100 dark:bg-zinc-800" />
                <div className="w-10 h-5 rounded bg-zinc-100 dark:bg-zinc-800" />
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 lg:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isClickable = Boolean(card.href);

        const cardContent = (
          <div
            className={cn(
              "w-full p-4 rounded-2xl border transition-all flex items-center justify-between group relative overflow-hidden shadow-2xs",
              card.bgClass,
              card.borderClass,
              isClickable && "cursor-pointer"
            )}
          >
            {/* Subtle bottom-anchored wave clipped cleanly inside rounded-2xl */}
            <svg
              aria-hidden="true"
              className={cn(
                "absolute right-0 bottom-0 w-36 h-14 pointer-events-none opacity-20 dark:opacity-15",
                card.waveColor
              )}
              viewBox="0 0 200 80"
              preserveAspectRatio="none"
              fill="none"
            >
              <path
                d="M0,56 C55,28 125,74 200,44 L200,80 L0,80 Z"
                fill="currentColor"
              />
            </svg>

            <div className="flex items-center gap-3.5 min-w-0 relative z-10">
              <div
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs",
                  card.iconBg,
                  card.iconColor
                )}
              >
                <Icon className="w-5 h-5 stroke-[2]" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--text-muted,#6B7280)] dark:text-zinc-400 font-semibold truncate">
                  {card.title}
                </div>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-xl sm:text-2xl font-bold tabular-nums font-mono text-[var(--text-primary,#111827)] dark:text-white tracking-tight leading-none">
                    {card.formattedValue}
                  </span>
                  {card.pill && (
                    <span
                      className={cn(
                        "inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold leading-none tabular-nums whitespace-nowrap",
                        card.pillClass
                      )}
                    >
                      {card.pill}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[var(--text-muted,#6B7280)] dark:text-zinc-400 font-mono mt-1 truncate">
                  {card.label}
                </div>
              </div>
            </div>

            {isClickable && (
              <div className="h-8 w-8 rounded-full bg-white/80 group-hover:bg-white dark:bg-white/10 dark:group-hover:bg-white/20 border border-black/5 dark:border-white/10 flex items-center justify-center text-zinc-500 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-white transition-all shrink-0 ml-2 relative z-10">
                <ChevronRight className="w-4 h-4" />
              </div>
            )}
          </div>
        );

        if (isClickable && card.href) {
          return (
            <Link
              key={card.title}
              href={card.href}
              prefetch={true}
              aria-label={`${card.title}: ${card.formattedValue}. ${card.label}. View details.`}
              className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9]/70 rounded-2xl"
            >
              {cardContent}
            </Link>
          );
        }

        return <div key={card.title}>{cardContent}</div>;
      })}
    </div>
  );
}
