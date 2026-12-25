"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/branding/theme-toggle";
import { NotificationsPopover } from "@/features/notifications/components/notifications-popover";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useCurrentUserAvatar } from "@/features/profile/utils/avatar-sync";
import { authClient } from "@/lib/auth-client";
import {
  Search,
  Menu,
  ChevronDown,
  LogOut,
  User,
  ShieldCheck,
  Loader2,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AppTopbarProps {
  user: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl?: string | null;
  };
  onOpenMobileMenu?: () => void;
  variant?: "default" | "minimal";
}

export function AppTopbar({ user, onOpenMobileMenu, variant = "minimal" }: AppTopbarProps) {
  const currentAvatarUrl = useCurrentUserAvatar(user.avatarUrl);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ forms: any[] } | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Global keyboard shortcut for search (Cmd+K / Ctrl+K)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchOpen(true);
      }
      if (e.key === "Escape") {
        setIsSearchOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Debounced search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(`/api/v1/search?q=${encodeURIComponent(searchQuery.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults({
            forms: data.forms || [],
          });
        }
      } catch (err) {
        console.error("Search error:", err);
      } finally {
        setIsSearching(false);
      }
    }, 250);
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await authClient.signOut();
      window.location.href = "/login";
    } catch (err) {
      console.error("Sign out error:", err);
      window.location.href = "/login";
    }
  }

  const isMinimal = variant === "minimal";

  return (
    <header
      className={cn(
        "shrink-0 w-full px-4 sm:px-6 md:px-8 border-b flex items-center justify-between sticky top-0 z-30 transition-colors duration-200",
        isMinimal
          ? "h-14 border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950"
          : "h-[72px] border-slate-200/70 dark:border-white/10 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md"
      )}
    >
      {/* Left: Mobile Toggle + Interactive Search Bar */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Open mobile navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full max-w-sm hidden sm:block" ref={searchContainerRef}>
          <div
            className={cn(
              "flex items-center gap-2 w-full transition-all",
              isMinimal
                ? "h-9 pl-3 pr-2 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-[var(--border-subtle)] dark:border-zinc-800 focus-within:bg-white dark:focus-within:bg-zinc-900 focus-within:border-[#5B3DF5]/60 focus-within:ring-2 focus-within:ring-[#5B3DF5]/15"
                : "h-10 pl-3.5 pr-2.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/60 dark:border-white/5 focus-within:ring-2 focus-within:ring-[#5B3DF5]/35 focus-within:bg-white dark:focus-within:bg-slate-800"
            )}
          >
            <Search
              className={cn(
                "w-4 h-4 shrink-0 pointer-events-none",
                isMinimal ? "text-zinc-400" : "text-slate-400"
              )}
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              aria-label="Search your forms"
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              placeholder="Search your forms..."
              className={cn(
                "flex-1 min-w-0 bg-transparent text-xs placeholder:text-slate-400 focus:outline-none",
                isMinimal
                  ? "text-zinc-800 dark:text-zinc-200"
                  : "text-slate-700 dark:text-slate-200"
              )}
            />
            <kbd
              onClick={() => {
                searchInputRef.current?.focus();
                setIsSearchOpen(true);
              }}
              className={cn(
                "shrink-0 inline-flex items-center justify-center px-1.5 py-0.5 rounded-md text-[10px] font-mono font-medium leading-none select-none cursor-pointer",
                isMinimal
                  ? "bg-white dark:bg-zinc-800 border border-zinc-200/90 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400"
                  : "bg-white dark:bg-slate-700 border border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-slate-300"
              )}
              title="Press Cmd/Ctrl + K to search"
            >
              ⌘K
            </kbd>
          </div>

          {/* Floating Search Popover */}
          {isSearchOpen && searchQuery.trim().length > 0 && (
            <div
              className={cn(
                "absolute left-0 top-12 w-full min-w-[340px] shadow-xl py-2.5 z-50 animate-in fade-in zoom-in-95 duration-150 max-h-[380px] overflow-y-auto",
                isMinimal
                  ? "bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/90 dark:border-zinc-800"
                  : "bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-white/10"
              )}
            >
              {isSearching ? (
                <div className="flex items-center justify-center py-6 text-xs text-slate-400 gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-purple-600" />
                  <span>Searching...</span>
                </div>
              ) : searchResults &&
                searchResults.forms.length === 0 ? (
                <div className="py-6 px-4 text-center text-xs text-slate-400">
                  No forms match &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Forms Results */}
                  {searchResults && searchResults.forms.length > 0 && (
                    <div>
                      <div className="px-3.5 pb-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                        Your Forms
                      </div>
                      <div className="space-y-0.5">
                        {searchResults.forms.map((form) => (
                          <Link
                            key={form.id}
                            href={`/forms/${form.id}/edit`}
                            onClick={() => {
                              setIsSearchOpen(false);
                              setSearchQuery("");
                            }}
                            className={cn(
                              "flex items-center justify-between px-3.5 py-2 transition-colors text-xs",
                              isMinimal
                                ? "hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
                                : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                            )}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <FileText className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                              <span className="truncate font-medium">{form.title}</span>
                            </div>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 shrink-0 capitalize font-mono">
                              {form.status.toLowerCase()}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Theme Toggle + Bell + User Menu */}
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle variant={variant} />

        {/* Notifications Popover */}
        <NotificationsPopover />

        {/* User Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={cn(
              "flex items-center transition-all",
              isMinimal
                ? "gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-transparent hover:border-zinc-200 dark:hover:border-zinc-800"
                : "gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800/70 border border-transparent hover:border-slate-200/60 dark:hover:border-white/5"
            )}
            aria-expanded={isDropdownOpen}
            aria-haspopup="true"
          >
            <UserAvatar
              src={currentAvatarUrl}
              name={user.displayName || user.username}
              size="sm"
              className={cn(
                "rounded-full ring-1 shrink-0",
                isMinimal
                  ? "w-7 h-7 ring-zinc-200 dark:ring-zinc-700"
                  : "w-8 h-8 ring-slate-200/60 dark:ring-white/10 shadow-sm"
              )}
            />
            <span
              className={cn(
                "text-xs font-semibold max-w-[120px] truncate hidden md:inline",
                isMinimal
                  ? "text-zinc-800 dark:text-zinc-200"
                  : "text-slate-800 dark:text-slate-200"
              )}
            >
              {user.displayName || user.username}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 transition-transform duration-200" />
          </button>

          {isDropdownOpen && (
            <div
              className={cn(
                "absolute right-0 mt-2 w-56 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150",
                isMinimal
                  ? "bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/90 dark:border-zinc-800"
                  : "bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-white/10"
              )}
            >
              <div className="px-4 py-2.5 border-b border-slate-100 dark:border-white/5 flex items-center gap-3">
                <UserAvatar
                  src={currentAvatarUrl}
                  name={user.displayName || user.username}
                  size="sm"
                  className="w-9 h-9 rounded-full ring-2 ring-slate-100 dark:ring-white/10 shrink-0 shadow-xs"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {user.displayName}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    @{user.username}
                  </p>
                  <div className="mt-1 inline-flex items-center gap-1.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Neon DB Connected</span>
                  </div>
                </div>
              </div>

              <div className="py-1">
                <Link
                  href="/profile"
                  prefetch={true}
                  onClick={() => setIsDropdownOpen(false)}
                  className="w-full px-4 py-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Profile</span>
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="w-full px-4 py-2 text-left text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2.5 transition-colors"
                >
                  {isSigningOut ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <LogOut className="w-3.5 h-3.5" />
                  )}
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
