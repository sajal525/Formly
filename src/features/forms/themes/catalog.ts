export type ThemeCategory =
  | "All"
  | "Minimal"
  | "Education"
  | "Professional"
  | "Fun"
  | "Nature"
  | "Event"
  | "Dark";

export interface FormlyThemePreset {
  id: string;
  name: string;
  description: string;
  category: ThemeCategory;
  badgeLabel?: string;
  accentColor: string;
  gradientClass: string;
  solidBgColor: string;
  cardClass: string;
  badgeClass: string;
  previewColors: string[];
  isDark?: boolean;
  decorativeStyle?: "dots" | "floral" | "tech" | "tech-green" | "couture" | "orbital" | "mission" | "playful" | "vintage" | "space" | "nature" | "royal" | "academic" | "festive" | "nothing" | "cartoon";
}

export const THEME_CATEGORIES: ThemeCategory[] = [
  "All",
  "Minimal",
  "Professional",
  "Fun",
  "Dark",
];

export const FORMLY_THEME_CATALOG: FormlyThemePreset[] = [
  {
    id: "soft-lavender", // Also referred to as Minimal in B2
    name: "Minimal",
    description: "Clean and simple design",
    category: "Minimal",
    accentColor: "#7C3AED",
    gradientClass: "from-purple-50/70 via-indigo-50/40 to-violet-50/60 dark:from-slate-950 dark:via-purple-950/30 dark:to-indigo-950/40",
    solidBgColor: "#F5F3FF",
    cardClass: "bg-white/95 dark:bg-slate-900/95 border-purple-200/60 dark:border-purple-900/30",
    badgeClass: "bg-purple-100 text-purple-700 dark:bg-purple-950/80 dark:text-purple-300",
    previewColors: ["#7C3AED", "#C4B5FD", "#F5F3FF"],
    decorativeStyle: "dots",
  },
  {
    id: "classic-royal",
    name: "Classic Royal",
    description: "Elegant and professional",
    category: "Professional",
    accentColor: "#D97706",
    gradientClass: "from-slate-900 via-indigo-950 to-blue-950 text-white",
    solidBgColor: "#0F172A",
    cardClass: "bg-slate-900/90 text-white border-amber-500/40 shadow-xl",
    badgeClass: "bg-amber-950/80 text-amber-300 border border-amber-600/50",
    previewColors: ["#D97706", "#F59E0B", "#1E1B4B"],
    isDark: true,
    decorativeStyle: "royal",
  },
  {
    id: "tech",
    name: "Tech",
    description: "Modern and futuristic",
    category: "Dark",
    accentColor: "#06B6D4",
    gradientClass: "from-slate-950 via-cyan-950/50 to-blue-950 text-white",
    solidBgColor: "#030712",
    cardClass: "bg-slate-900/95 text-white border-cyan-500/40 shadow-xl shadow-cyan-950/30",
    badgeClass: "bg-cyan-950 text-cyan-300 border border-cyan-600/40",
    previewColors: ["#06B6D4", "#67E8F9", "#082F49"],
    isDark: true,
    decorativeStyle: "tech",
  },
  {
    id: "gen-z",
    name: "Gen-Z",
    description: "Acid yellow & sticker drop pop",
    category: "Fun",
    badgeLabel: "Drop",
    accentColor: "#111118",
    gradientClass: "from-[#F4FA00] via-[#F4FA00] to-[#F4FA00] text-[#111118]",
    solidBgColor: "#F4FA00",
    cardClass: "bg-white text-[#111118] border-[2.5px] border-[#111118] rounded-[16px] shadow-[5px_5px_0px_#111118]",
    badgeClass: "bg-[#2D9A5D] text-white border-2 border-[#111118] rounded-full shadow-[2px_2px_0px_#111118]",
    previewColors: ["#F4FA00", "#111118", "#A88BFA", "#FF7A6B"],
    isDark: false,
    decorativeStyle: "playful",
  },
  {
    id: "vintage",
    name: "Vintage",
    description: "Retro 90s editorial print",
    category: "Minimal",
    badgeLabel: "Retro",
    accentColor: "#C84B50",
    gradientClass: "from-[#DFCCA8] via-[#E1CEAA] to-[#DFCCA8] text-[#1A1A1A]",
    solidBgColor: "#DFCCA8",
    cardClass: "bg-[#FCF6F0] text-[#1A1A1A] border border-[#8B857F] rounded-none shadow-[6px_6px_0px_#2A2623]",
    badgeClass: "bg-[#E1CEAA] text-[#1A1A1A] border border-[#8B857F] rounded-none",
    previewColors: ["#DFCCA8", "#FCF6F0", "#6F9CD0", "#C84B50"],
    isDark: false,
    decorativeStyle: "vintage",
  },
  {
    id: "cartoon",
    name: "Cartoon Broadcast",
    description: "Comic ink & broadcast pop",
    category: "Fun",
    badgeLabel: "Toon",
    accentColor: "#00AEEF",
    gradientClass: "from-[#101426] via-[#151C36] to-[#101426] text-[#111318]",
    solidBgColor: "#101426",
    cardClass: "bg-[#FFFDF7] text-[#111318] border-[2.5px] border-[#111318] rounded-[10px] shadow-[5px_5px_0px_#111318]",
    badgeClass: "bg-[#FFD400] text-[#111318] border-2 border-[#111318] rounded-[6px] shadow-[2px_2px_0px_#111318]",
    previewColors: ["#101426", "#00AEEF", "#FFD400", "#FF3B7F"],
    isDark: false,
    decorativeStyle: "cartoon",
  },
  {
    id: "tech-green-dark",
    name: "NVIDIA",
    description: "Matte black & electric green",
    category: "Dark",
    badgeLabel: "Dev",
    accentColor: "#76B900",
    gradientClass: "from-[#0A0A0A] via-[#0F120C] to-[#0A0A0A] text-white",
    solidBgColor: "#0A0A0A",
    cardClass: "bg-[#141414] text-white border border-[#2A2A2A] rounded-[2px] shadow-[0_4px_20px_rgba(0,0,0,0.6)]",
    badgeClass: "bg-[#1E1E1E] text-[#76B900] border border-[#76B900]/40 rounded-[2px]",
    previewColors: ["#0A0A0A", "#141414", "#2A2A2A", "#76B900"],
    isDark: true,
    decorativeStyle: "tech-green",
  },
  {
    id: "atelier-couture-dark",
    name: "Dior",
    description: "Obsidian black & champagne gold",
    category: "Dark",
    badgeLabel: "Luxury",
    accentColor: "#C8B28A",
    gradientClass: "from-[#070707] via-[#111111] to-[#070707] text-[#F7F0EA]",
    solidBgColor: "#070707",
    cardClass: "bg-[#111111] text-[#F7F0EA] border border-[#C8B28A]/80 rounded-[2px] shadow-[0_12px_48px_rgba(0,0,0,0.85)]",
    badgeClass: "bg-[#191817] text-[#C8B28A] border border-[#C8B28A]/45 rounded-[2px]",
    previewColors: ["#070707", "#111111", "#C8B28A", "#F7F0EA"],
    isDark: true,
    decorativeStyle: "couture",
  },
  {
    id: "deep-space-mission",
    name: "Space",
    description: "Obsidian slate, gold & mission red",
    category: "Dark",
    badgeLabel: "Mission",
    accentColor: "#E03C31",
    gradientClass: "from-[#0B0D10] via-[#12161C] to-[#0B0D10] text-[#F8FAFC]",
    solidBgColor: "#0B0D10",
    cardClass: "bg-[#12161C] text-[#F8FAFC] border border-[#262B33] rounded-[4px] shadow-[0_12px_36px_rgba(0,0,0,0.65)]",
    badgeClass: "bg-[#E03C31] text-white rounded-[2px]",
    previewColors: ["#0B0D10", "#12161C", "#C8A96E", "#E03C31"],
    isDark: true,
    decorativeStyle: "mission",
  },
  {
    id: "nothing",
    name: "Nothing",
    description: "Minimal tech aesthetic",
    category: "Minimal",
    badgeLabel: "Tech",
    accentColor: "#DC2626",
    gradientClass: "from-stone-50 via-neutral-50 to-stone-100/80 text-neutral-900",
    solidBgColor: "#FAFAFA",
    cardClass: "bg-white text-neutral-900 border-neutral-900 shadow-none",
    badgeClass: "bg-white text-neutral-900 border border-neutral-900",
    previewColors: ["#DC2626", "#9CA3AF", "#FFFFFF"],
    isDark: false,
    decorativeStyle: "nothing",
  },
];

export const LEGACY_PARTY_EVENT_PRESET: FormlyThemePreset = {
  id: "party-event",
  name: "Party / Event",
  description: "Great for registrations",
  category: "Event",
  badgeLabel: "Event",
  accentColor: "#F43F5E",
  gradientClass: "from-pink-50/80 via-orange-50/50 to-rose-50/60 dark:from-slate-950 dark:via-pink-950/40 dark:to-orange-950/30",
  solidBgColor: "#FFF1F2",
  cardClass: "bg-white/95 dark:bg-slate-900/95 border-rose-200/80 dark:border-rose-900/40",
  badgeClass: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
  previewColors: ["#F43F5E", "#FB7185", "#FFE4E6"],
  decorativeStyle: "festive",
};

export function findThemePreset(themeKey?: string | null): FormlyThemePreset {
  if (!themeKey) return FORMLY_THEME_CATALOG[0];

  // Match by id or normalize alias
  const clean = themeKey.toLowerCase().trim();
  const direct = FORMLY_THEME_CATALOG.find((t) => t.id === clean);
  if (direct) return direct;

  // Legacy party-event preservation for existing saved/published forms
  if (clean === "party-event" || clean === "healthcare-rose" || clean === "event-vibrant") {
    return LEGACY_PARTY_EVENT_PRESET;
  }

  // Aliases for backward compatibility
  if (clean === "retro-90s-vintage" || clean === "retro-90s") {
    return FORMLY_THEME_CATALOG.find((t) => t.id === "vintage") || FORMLY_THEME_CATALOG[0];
  }
  if (clean === "nvidia" || clean === "tech-green" || clean === "tech-green-dark") {
    return FORMLY_THEME_CATALOG.find((t) => t.id === "tech-green-dark") || FORMLY_THEME_CATALOG[0];
  }
  if (clean === "dior" || clean === "atelier-couture" || clean === "couture" || clean === "atelier-couture-dark") {
    return FORMLY_THEME_CATALOG.find((t) => t.id === "atelier-couture-dark") || FORMLY_THEME_CATALOG[0];
  }
  if (
    clean === "space" ||
    clean === "orbital" ||
    clean === "deep-space" ||
    clean === "deep-space-orbital" ||
    clean === "mission" ||
    clean === "great-mission" ||
    clean === "deep-space-mission"
  ) {
    return FORMLY_THEME_CATALOG.find((t) => t.id === "deep-space-mission") || FORMLY_THEME_CATALOG[0];
  }
  if (clean === "cartoon-broadcast" || clean === "toon" || clean === "cartoon") {
    return FORMLY_THEME_CATALOG.find((t) => t.id === "cartoon") || FORMLY_THEME_CATALOG[0];
  }
  if (clean === "genz-streetwear" || clean === "streetwear" || clean === "gen-z" || clean === "genz") {
    return FORMLY_THEME_CATALOG.find((t) => t.id === "gen-z") || FORMLY_THEME_CATALOG[0];
  }
  if (clean === "minimal") return FORMLY_THEME_CATALOG[0];
  if (clean === "survey-purple") return FORMLY_THEME_CATALOG.find((t) => t.id === "gen-z") || FORMLY_THEME_CATALOG[0];
  if (clean === "education-soft") return FORMLY_THEME_CATALOG[0];
  if (clean === "business-amber") return FORMLY_THEME_CATALOG.find((t) => t.id === "classic-royal") || FORMLY_THEME_CATALOG[0];
  if (clean === "feedback-mint" || clean === "business-emerald") return FORMLY_THEME_CATALOG[0];

  return FORMLY_THEME_CATALOG[0];
}
