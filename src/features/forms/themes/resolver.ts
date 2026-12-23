import { findThemePreset, FormlyThemePreset } from "./catalog";
import { ThemeOverrides } from "./schema";
import { PRIMARY_COLOR_SWATCHES, FONT_PAIR_OPTIONS, CARD_STYLE_OPTIONS } from "./tokens";

export interface ResolvedThemeTokens {
  preset: FormlyThemePreset;
  accentColor: string;
  backgroundMode: "solid" | "gradient" | "image";
  backgroundClass: string;
  backgroundStyle?: React.CSSProperties;
  cardClass: string;
  badgeClass: string;
  headingFontClass: string;
  bodyFontClass: string;
  headerAlignment: "left" | "center";
  headerPaddingClass: string;
  isDark: boolean;
  isNothing: boolean;
  isCartoon: boolean;
  isVintage: boolean;
  isTechGreen: boolean;
  isCouture: boolean;
  isOrbital: boolean;
  isMission: boolean;
  isGenZ: boolean;
}

export function resolveThemeTokens(
  themeKey?: string | null,
  overrides?: ThemeOverrides | null
): ResolvedThemeTokens {
  const preset = findThemePreset(themeKey);
  const isNothing = preset.id === "nothing";
  const isCartoon = preset.id === "cartoon";
  const isVintage = preset.id === "vintage";
  const isTechGreen = preset.id === "tech-green-dark";
  const isCouture = preset.id === "atelier-couture-dark";
  const isOrbital = preset.id === "deep-space-orbital";
  const isMission = preset.id === "deep-space-mission";
  const isGenZ = preset.id === "gen-z";

  // 1. Accent color
  let accentColor = preset.accentColor;
  if (overrides?.primaryColorKey) {
    const swatch = PRIMARY_COLOR_SWATCHES.find((s) => s.key === overrides.primaryColorKey);
    if (swatch) {
      accentColor = swatch.hex;
    }
  }

  // 2. Background mode and style
  const backgroundMode = overrides?.background?.mode || "gradient";
  let backgroundClass = preset.gradientClass;
  let backgroundStyle: React.CSSProperties | undefined = undefined;

  if (isNothing) {
    backgroundClass = "bg-[#FAFAFA] text-neutral-950";
    if (backgroundMode === "solid") {
      backgroundStyle = { backgroundColor: preset.solidBgColor };
    }
  } else if (isCartoon) {
    backgroundClass = "bg-[#101426] text-[#111318]";
    if (backgroundMode === "solid") {
      backgroundStyle = { backgroundColor: preset.solidBgColor };
    }
  } else if (isVintage) {
    backgroundClass = "bg-[#DFCCA8] text-[#1A1A1A]";
    if (backgroundMode === "solid") {
      backgroundStyle = { backgroundColor: preset.solidBgColor };
    }
  } else if (isTechGreen) {
    backgroundClass = "bg-[#0A0A0A] text-white";
    if (backgroundMode === "solid") {
      backgroundStyle = { backgroundColor: preset.solidBgColor };
    }
  } else if (isCouture) {
    backgroundClass = "bg-[#070707] text-[#F7F0EA]";
    if (backgroundMode === "solid") {
      backgroundStyle = { backgroundColor: preset.solidBgColor };
    }
  } else if (isOrbital) {
    backgroundClass = "bg-[#030712] text-[#F8FAFC]";
    if (backgroundMode === "solid") {
      backgroundStyle = { backgroundColor: preset.solidBgColor };
    }
  } else if (isMission) {
    backgroundClass = "bg-[#0B0D10] text-[#F8FAFC]";
    if (backgroundMode === "solid") {
      backgroundStyle = { backgroundColor: preset.solidBgColor };
    }
  } else if (isGenZ) {
    backgroundClass = "bg-[#F4FA00] text-[#111118]";
    if (backgroundMode === "solid") {
      backgroundStyle = { backgroundColor: preset.solidBgColor };
    }
  } else if (backgroundMode === "solid") {
    backgroundClass = "";
    backgroundStyle = { backgroundColor: preset.solidBgColor };
  } else {
    // gradient mode
    backgroundClass = preset.gradientClass;
  }

  // 3. Card style
  let cardClass = preset.cardClass;
  if (overrides?.cardStyle) {
    const cardOpt = CARD_STYLE_OPTIONS.find((c) => c.key === overrides.cardStyle);
    if (cardOpt) {
      if (overrides.cardStyle === "glass") {
        cardClass = isNothing
          ? "backdrop-blur-md bg-white/90 border border-neutral-900 text-neutral-950 shadow-md"
          : isCartoon
          ? "bg-[#FFFDF7] border-[2.5px] border-[#111318] text-[#111318] rounded-[10px] shadow-[5px_5px_0px_#111318]"
          : isVintage
          ? "bg-[#FCF6F0] border border-[#8B857F] text-[#1A1A1A] rounded-none shadow-[6px_6px_0px_#2A2623]"
          : isTechGreen
          ? "bg-[#141414]/95 border border-[#2A2A2A] text-white rounded-[2px] shadow-[0_4px_20px_rgba(0,0,0,0.6)]"
          : isCouture
          ? "bg-[#111111]/95 border border-[#C8B28A]/70 text-[#F7F0EA] rounded-[2px] shadow-[0_12px_48px_rgba(0,0,0,0.85)]"
          : isOrbital
          ? "bg-[#0F172A]/75 backdrop-blur-md border border-slate-400/20 text-[#F8FAFC] rounded-[6px] shadow-[0_12px_40px_rgba(0,0,0,0.65)]"
          : isMission
          ? "bg-[#12161C]/95 border border-[#262B33] text-[#F8FAFC] rounded-[4px] shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
          : isGenZ
          ? "bg-white border-[2.5px] border-[#111118] text-[#111118] rounded-[16px] shadow-[5px_5px_0px_#111118]"
          : preset.isDark
          ? "backdrop-blur-md bg-slate-900/80 border border-white/15 text-white shadow-xl"
          : "backdrop-blur-md bg-white/80 border border-white/60 shadow-lg";
      } else if (overrides.cardStyle === "outlined") {
        cardClass = isNothing
          ? "bg-white border-2 border-neutral-950 text-neutral-950 shadow-none"
          : isCartoon
          ? "bg-[#FFFDF7] border-2 border-[#111318] text-[#111318] rounded-[10px] shadow-none"
          : isVintage
          ? "bg-[#FCF6F0] border-2 border-[#2A2623] text-[#1A1A1A] rounded-none shadow-none"
          : isTechGreen
          ? "bg-[#141414] border-2 border-[#76B900]/70 text-white rounded-[2px] shadow-none"
          : isCouture
          ? "bg-[#111111] border border-[#C8B28A] text-[#F7F0EA] rounded-[2px] shadow-none"
          : isOrbital
          ? "bg-[#0F172A] border border-[#38BDF8]/60 text-[#F8FAFC] rounded-[6px] shadow-none"
          : isMission
          ? "bg-[#12161C] border border-[#C8A96E] text-[#F8FAFC] rounded-[4px] shadow-none"
          : isGenZ
          ? "bg-white border-[2.5px] border-[#111118] text-[#111118] rounded-[16px] shadow-none"
          : preset.isDark
          ? "bg-slate-950 border-2 border-slate-700 text-white shadow-none"
          : "bg-white border-2 border-slate-300 shadow-none";
      } else {
        // default
        cardClass = preset.cardClass;
      }
    }
  }

  // 4. Font pairing
  let headingFontClass = isNothing
    ? "font-sans font-bold tracking-tight text-neutral-950"
    : isCartoon
    ? "font-[var(--font-fredoka),Fredoka,Nunito,sans-serif] font-bold text-[#111318]"
    : isVintage
    ? "font-[var(--font-montserrat),Montserrat,sans-serif] font-extrabold tracking-tight text-[#1A1A1A]"
    : isTechGreen
    ? "font-[var(--font-space-grotesk),Space_Grotesk,Inter,sans-serif] font-bold tracking-[-0.02em] text-white"
    : isCouture
    ? "font-[var(--font-playfair),Playfair_Display,Cormorant_Garamond,serif] font-medium text-[#F7F0EA]"
    : isOrbital
    ? "font-[var(--font-space-grotesk),Space_Grotesk,Inter,sans-serif] font-bold tracking-[-0.02em] text-[#F8FAFC]"
    : isMission
    ? "font-[var(--font-space-grotesk),Space_Grotesk,Inter,sans-serif] font-bold tracking-[-0.02em] text-[#F8FAFC]"
    : isGenZ
    ? "font-[var(--font-space-grotesk),Space_Grotesk,Plus_Jakarta_Sans,sans-serif] font-extrabold tracking-[-0.03em] text-[#111118]"
    : "font-sans";
  let bodyFontClass = isNothing
    ? "font-sans text-neutral-600"
    : isCartoon
    ? "font-[var(--font-nunito),Nunito,DM_Sans,sans-serif] text-[#4A5065]"
    : isVintage
    ? "font-[var(--font-dm-sans),DM_Sans,sans-serif] text-[#3B3734]"
    : isTechGreen
    ? "font-[var(--font-inter),Inter,sans-serif] text-[#A0A0A0]"
    : isCouture
    ? "font-[var(--font-cormorant),Cormorant_Garamond,serif] italic text-[#B8ACA0]"
    : isOrbital
    ? "font-[var(--font-inter),Inter,sans-serif] text-[#94A3B8]"
    : isMission
    ? "font-[var(--font-inter),Inter,sans-serif] text-[#9AA4B2]"
    : isGenZ
    ? "font-[var(--font-plus-jakarta),Plus_Jakarta_Sans,DM_Sans,sans-serif] text-[#3C3C4A]"
    : "font-sans";
  if (overrides?.fontPairKey) {
    const fontOpt = FONT_PAIR_OPTIONS.find((f) => f.key === overrides.fontPairKey);
    if (fontOpt) {
      headingFontClass = fontOpt.headingFont;
      bodyFontClass = fontOpt.bodyFont;
    }
  } else if (preset.isDark) {
    headingFontClass = "font-sans font-semibold tracking-tight";
  }

  // 5. Header settings
  const headerAlignment = overrides?.header?.layout === "centered" ? "center" : "left";
  let headerPaddingClass = "p-6 sm:p-8";
  if (overrides?.header?.height === "compact") {
    headerPaddingClass = "p-4 sm:p-5";
  } else if (overrides?.header?.height === "spacious") {
    headerPaddingClass = "p-8 sm:p-12";
  }

  return {
    preset,
    accentColor,
    backgroundMode,
    backgroundClass,
    backgroundStyle,
    cardClass,
    badgeClass: preset.badgeClass,
    headingFontClass,
    bodyFontClass,
    headerAlignment,
    headerPaddingClass,
    isDark: Boolean(preset.isDark),
    isNothing,
    isCartoon,
    isVintage,
    isTechGreen,
    isCouture,
    isOrbital,
    isMission,
    isGenZ,
  };
}
