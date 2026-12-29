import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type {
  AppearanceMode,
  BoardThemeDefinition,
  BoardThemeId,
  GameThemeContextType,
} from "../types/types";

export const BOARD_THEMES: Record<BoardThemeId, BoardThemeDefinition> = {
  wood: {
    id: "wood",
    name: "Wooden",
    description: "Warm maple & walnut",
    lightSquare: "#ecd4b1",
    darkSquare: "#a67144",
    border: "border-[#6b4423]",
    selectedBg: "rgba(245, 198, 70, 0.55)",
    validDot: "rgba(62, 39, 18, 0.42)",
    captureRing: "rgba(62, 39, 18, 0.5)",
    coordLight: "#7c512c",
    coordDark: "#f3e2c7",
  },
  green: {
    id: "green",
    name: "White & Green",
    description: "Crisp classic green",
    lightSquare: "#f3f4e7",
    darkSquare: "#6f9254",
    border: "border-[#4b6736]",
    selectedBg: "rgba(246, 232, 92, 0.58)",
    validDot: "rgba(38, 60, 24, 0.35)",
    captureRing: "rgba(38, 60, 24, 0.45)",
    coordLight: "#55723f",
    coordDark: "#f3f4e7",
  },
  classic: {
    id: "classic",
    name: "White & Black",
    description: "Clean monochrome",
    lightSquare: "#f2f2f2",
    darkSquare: "#52525b",
    border: "border-[#27272a]",
    selectedBg: "rgba(96, 165, 250, 0.52)",
    validDot: "rgba(24, 24, 27, 0.38)",
    captureRing: "rgba(24, 24, 27, 0.48)",
    coordLight: "#52525b",
    coordDark: "#f4f4f5",
  },
};

export const BOARD_THEME_LIST: BoardThemeDefinition[] = [
  BOARD_THEMES.wood,
  BOARD_THEMES.green,
  BOARD_THEMES.classic,
];

const APPEARANCE_KEY = "chess_appearance_mode";
const BOARD_THEME_KEY = "chess_board_theme";

const readStoredAppearance = (): AppearanceMode => {
  if (typeof window === "undefined") return "system";
  const saved = window.localStorage.getItem(APPEARANCE_KEY);
  if (saved === "light" || saved === "dark" || saved === "system") return saved;
  return "system";
};

const readStoredBoardTheme = (): BoardThemeId => {
  if (typeof window === "undefined") return "green";
  const saved = window.localStorage.getItem(BOARD_THEME_KEY);
  if (saved === "wood" || saved === "green" || saved === "classic") return saved;
  return "green";
};

const GameThemeContext = createContext<GameThemeContextType | undefined>(undefined);

export const useGameThemeContext = () => {
  const context = useContext(GameThemeContext);
  if (!context) {
    throw new Error("useGameThemeContext must be used within a GameThemeProvider");
  }
  return context;
};

export const GameThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [appearanceMode, setAppearanceModeState] = useState<AppearanceMode>(readStoredAppearance);
  const [systemDark, setSystemDark] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  });
  const [boardTheme, setBoardThemeState] = useState<BoardThemeId>(readStoredBoardTheme);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  const isDark = appearanceMode === "system" ? systemDark : appearanceMode === "dark";

  const setAppearanceMode = useCallback((mode: AppearanceMode) => {
    setAppearanceModeState(mode);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(APPEARANCE_KEY, mode);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setAppearanceMode(isDark ? "light" : "dark");
  }, [isDark, setAppearanceMode]);

  const setBoardTheme = useCallback((theme: BoardThemeId) => {
    setBoardThemeState(theme);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(BOARD_THEME_KEY, theme);
    }
  }, []);

  const boardThemeConfig = BOARD_THEMES[boardTheme];

  const themeClasses = isDark
    ? "bg-zinc-950 text-zinc-100"
    : "bg-stone-100 text-zinc-900";
  const cardClasses = isDark
    ? "bg-zinc-900/95 border-zinc-800"
    : "bg-white border-stone-200";
  const mutedTextClasses = isDark ? "text-zinc-400" : "text-zinc-500";
  const inputClasses = isDark
    ? "bg-zinc-800 border-zinc-700 text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
    : "bg-stone-50 border-stone-300 text-zinc-900 placeholder-zinc-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none";
  const buttonClasses = isDark
    ? "bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-100"
    : "bg-stone-100 hover:bg-stone-200 border-stone-300 text-zinc-800";
  const primaryButtonClasses = isDark
    ? "bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500/40 shadow-sm"
    : "bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700/20 shadow-sm";
  const getBorder = isDark
    ? "ring-2 ring-emerald-400 border-emerald-500/60"
    : "ring-2 ring-emerald-600 border-emerald-600";
  const getHoverClasses = "hover:brightness-95";

  return (
    <GameThemeContext.Provider
      value={{
        isDark,
        appearanceMode,
        setAppearanceMode,
        toggleTheme,
        boardTheme,
        setBoardTheme,
        boardThemeConfig,
        themeClasses,
        cardClasses,
        inputClasses,
        buttonClasses,
        primaryButtonClasses,
        getBorder,
        getHoverClasses,
        mutedTextClasses,
      }}
    >
      {children}
    </GameThemeContext.Provider>
  );
};
