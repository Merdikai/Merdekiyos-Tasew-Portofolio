export type ThemeMode = "light" | "dark";

export interface ThemeOption {
  id: string;
  name: string;
  featured?: boolean;
  color: string;
  onColor?: string;
  darkColor?: string;
  darkOnColor?: string;
  darkShade: string;
  bright: string;
  glow: string;
  rgb: string;
  darkRgb?: string;
}

export const themes: ThemeOption[] = [
  {
    id: "mono",
    name: "Pure Black Mono",
    featured: true,
    color: "#111115",
    onColor: "#ffffff",
    darkColor: "#ffffff",
    darkOnColor: "#000000",
    darkShade: "#a1a1aa",
    bright: "#ffffff",
    glow: "rgba(255, 255, 255, 0.16)",
    rgb: "17, 17, 21",
    darkRgb: "255, 255, 255",
  },
  {
    id: "midnight-gold",
    name: "Midnight Gold",
    featured: true,
    color: "#9a7332",
    onColor: "#ffffff",
    darkColor: "#dfc18c",
    darkOnColor: "#080a0f",
    darkShade: "#9b7d4b",
    bright: "#dfc18c",
    glow: "rgba(223, 193, 140, 0.25)",
    rgb: "154, 115, 50",
    darkRgb: "223, 193, 140",
  },
  {
    id: "indigo",
    name: "Electric Indigo",
    color: "#4f46e5",
    onColor: "#ffffff",
    darkColor: "#6366f1",
    darkOnColor: "#ffffff",
    darkShade: "#4338ca",
    bright: "#818cf8",
    glow: "rgba(79, 70, 229, 0.25)",
    rgb: "79, 70, 229",
    darkRgb: "99, 102, 241",
  },
  {
    id: "azure",
    name: "Ocean Azure",
    color: "#0284c7",
    onColor: "#ffffff",
    darkColor: "#0ea5e9",
    darkOnColor: "#061018",
    darkShade: "#0369a1",
    bright: "#38bdf8",
    glow: "rgba(2, 132, 199, 0.25)",
    rgb: "2, 132, 199",
    darkRgb: "14, 165, 233",
  },
  {
    id: "violet",
    name: "Royal Violet",
    color: "#7c3aed",
    onColor: "#ffffff",
    darkColor: "#8b5cf6",
    darkOnColor: "#ffffff",
    darkShade: "#6d28d9",
    bright: "#a78bfa",
    glow: "rgba(124, 58, 237, 0.25)",
    rgb: "124, 58, 237",
    darkRgb: "139, 92, 246",
  },
  {
    id: "emerald",
    name: "Clean Emerald",
    color: "#059669",
    onColor: "#ffffff",
    darkColor: "#10b981",
    darkOnColor: "#04120c",
    darkShade: "#047857",
    bright: "#34d399",
    glow: "rgba(5, 150, 105, 0.25)",
    rgb: "5, 150, 105",
    darkRgb: "16, 185, 129",
  },
  {
    id: "gold",
    name: "Imperial Amber",
    color: "#b45309",
    onColor: "#ffffff",
    darkColor: "#f59e0b",
    darkOnColor: "#0c0802",
    darkShade: "#b45309",
    bright: "#fbbf24",
    glow: "rgba(245, 158, 11, 0.28)",
    rgb: "180, 83, 9",
    darkRgb: "245, 158, 11",
  },
];

export const getSavedTheme = (): string => {
  const saved = localStorage.getItem("merdi_theme") || "midnight-gold";
  return themes.some((t) => t.id === saved) ? saved : "midnight-gold";
};

export const getSavedMode = (): ThemeMode => {
  const saved = localStorage.getItem("merdi_mode");
  return saved === "light" ? "light" : "dark";
};

export const applyTheme = (themeId: string, mode?: ThemeMode): void => {
  const currentMode: ThemeMode =
    mode ||
    (localStorage.getItem("merdi_mode") as ThemeMode) ||
    "dark";

  const theme = themes.find((t) => t.id === themeId) || themes[0];
  const root = document.documentElement;

  // Set mode & active signature accent attribute for CSS targeting and zero FOUC
  root.setAttribute("data-theme", currentMode);
  root.setAttribute("data-accent", theme.id);
  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  if (colorSchemeMeta) {
    colorSchemeMeta.setAttribute("content", currentMode);
  }
  if (currentMode === "dark") {
    root.classList.add("dark-theme");
    root.classList.add("dark");
  } else {
    root.classList.remove("dark-theme");
    root.classList.remove("dark");
  }

  // Choose accent & contrasting foreground colors matching active mode
  const activeColor =
    currentMode === "dark" && theme.darkColor ? theme.darkColor : theme.color;
  const activeOnColor =
    currentMode === "dark" && theme.darkOnColor ? theme.darkOnColor : theme.onColor || "#ffffff";
  const activeRgb =
    currentMode === "dark" && theme.darkRgb ? theme.darkRgb : theme.rgb;
  const activeGlow =
    currentMode === "dark"
      ? `rgba(${activeRgb}, 0.24)`
      : theme.glow;

  root.style.setProperty("--gold", activeColor);
  root.style.setProperty("--gold-bright", theme.bright);
  root.style.setProperty("--accent", activeColor);
  root.style.setProperty("--accent-on", activeOnColor);
  root.style.setProperty("--accent-light", theme.bright);
  root.style.setProperty("--accent-dark", theme.darkShade);
  root.style.setProperty("--border-accent", `rgba(${activeRgb}, 0.35)`);
  root.style.setProperty("--text-accent", activeColor);
  root.style.setProperty("--accent-glow", activeGlow);
  root.style.setProperty("--accent-rgb", activeRgb);

  localStorage.setItem("merdi_theme", theme.id);
  localStorage.setItem("merdi_mode", currentMode);

  window.dispatchEvent(
    new CustomEvent("portfolio-theme-change", {
      detail: { themeId: theme.id, mode: currentMode, color: activeColor, onColor: activeOnColor },
    })
  );
};

export const toggleThemeMode = (): ThemeMode => {
  const currentMode =
    (localStorage.getItem("merdi_mode") as ThemeMode) || "dark";
  const newMode: ThemeMode = currentMode === "dark" ? "light" : "dark";
  const currentTheme = localStorage.getItem("merdi_theme") || "midnight-gold";
  applyTheme(currentTheme, newMode);
  return newMode;
};
