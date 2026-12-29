import React from "react";
import { Check } from "lucide-react";
import { BOARD_THEME_LIST, useGameThemeContext } from "../context/themeContext";
import { useVolumeStateContext } from "../context/volumeContext";
import { playGameSound } from "../utils/soundEffects";
import type { BoardThemeId } from "../types/types";

interface BoardThemePickerProps {
  compact?: boolean;
}

const BoardThemePicker: React.FC<BoardThemePickerProps> = ({ compact = false }) => {
  const { boardTheme, setBoardTheme, isDark, mutedTextClasses } = useGameThemeContext();
  const { soundLevel } = useVolumeStateContext();

  const handleSelect = (id: BoardThemeId) => {
    setBoardTheme(id);
    playGameSound("tap", soundLevel);
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2" role="radiogroup" aria-label="Board theme">
        {BOARD_THEME_LIST.map((theme) => {
          const active = boardTheme === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => handleSelect(theme.id)}
              title={`${theme.name} board`}
              className={`group flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                active
                  ? isDark
                    ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                    : "border-emerald-600 bg-emerald-50 text-emerald-800"
                  : isDark
                  ? "border-zinc-700 bg-zinc-800/80 text-zinc-300 hover:border-zinc-500"
                  : "border-stone-300 bg-white text-zinc-700 hover:border-stone-400"
              }`}
            >
              <span className="grid grid-cols-2 w-4 h-4 rounded-sm overflow-hidden shrink-0 border border-black/20">
                <span style={{ backgroundColor: theme.lightSquare }} />
                <span style={{ backgroundColor: theme.darkSquare }} />
                <span style={{ backgroundColor: theme.darkSquare }} />
                <span style={{ backgroundColor: theme.lightSquare }} />
              </span>
              <span className="hidden sm:inline">{theme.name}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Board theme">
      {BOARD_THEME_LIST.map((theme) => {
        const active = boardTheme === theme.id;
        return (
          <button
            key={theme.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => handleSelect(theme.id)}
            className={`relative flex flex-col items-center gap-2 p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
              active
                ? isDark
                  ? "border-emerald-400 bg-emerald-500/10 ring-2 ring-emerald-400/30"
                  : "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-600/20"
                : isDark
                ? "border-zinc-700 bg-zinc-800/60 hover:border-zinc-500"
                : "border-stone-200 bg-stone-50 hover:border-stone-400"
            }`}
          >
            {active && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                <Check className="w-2.5 h-2.5" />
              </span>
            )}
            <div className="grid grid-cols-4 w-14 h-14 rounded-md overflow-hidden shadow-sm border border-black/20">
              {Array.from({ length: 16 }).map((_, idx) => {
                const r = Math.floor(idx / 4);
                const c = idx % 4;
                const isLight = (r + c) % 2 === 0;
                return (
                  <span
                    key={idx}
                    style={{
                      backgroundColor: isLight ? theme.lightSquare : theme.darkSquare,
                    }}
                  />
                );
              })}
            </div>
            <div>
              <div className="text-xs font-semibold leading-tight">{theme.name}</div>
              <div className={`text-[10px] leading-tight mt-0.5 ${mutedTextClasses}`}>
                {theme.description}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default BoardThemePicker;
