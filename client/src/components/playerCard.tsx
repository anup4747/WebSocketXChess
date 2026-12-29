import React from "react";
import { useGameThemeContext } from "../context/themeContext";

interface PlayerCardProps {
  name: string;
  points: number;
  isTurn: boolean;
  color: "white" | "black";
}

const PlayerCard: React.FC<PlayerCardProps> = ({ name, points, isTurn, color }) => {
  const { cardClasses, isDark, mutedTextClasses } = useGameThemeContext();

  return (
    <div
      className={`flex items-center justify-between gap-3 flex-1 min-w-0 rounded-xl px-3.5 py-2.5 border transition-all duration-200 ${cardClasses} ${
        isTurn
          ? isDark
            ? "ring-2 ring-emerald-400 border-emerald-500/60 shadow-lg shadow-emerald-950/30"
            : "ring-2 ring-emerald-600 border-emerald-500 shadow-md shadow-emerald-100"
          : "opacity-85"
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          className={`w-3.5 h-3.5 rounded-full shrink-0 border ${
            color === "white"
              ? "bg-stone-100 border-zinc-400"
              : "bg-zinc-800 border-zinc-500"
          }`}
        />
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate leading-tight">
            {name || (color === "white" ? "White" : "Black")}
          </p>
          <p className={`text-xs leading-tight mt-0.5 ${mutedTextClasses}`}>
            Score: <span className="font-medium">{points}</span>
          </p>
        </div>
      </div>

      {isTurn && (
        <span
          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
            isDark
              ? "bg-emerald-500/20 text-emerald-300"
              : "bg-emerald-100 text-emerald-800"
          }`}
        >
          Your turn
        </span>
      )}
    </div>
  );
};

export default PlayerCard;
