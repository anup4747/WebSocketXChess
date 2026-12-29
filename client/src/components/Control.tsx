import React from "react";
import { Link } from "react-router-dom";
import type { ControlProps } from "../types/types";
import { LogOut, RotateCcw } from "lucide-react";
import { useGameThemeContext } from "../context/themeContext";
import { useRoomContext } from "../context/roomContext";
import { useVolumeStateContext } from "../context/volumeContext";
import { playGameSound } from "../utils/soundEffects";

const Controls: React.FC<ControlProps> = ({ turn, resetGame }) => {
  const { buttonClasses, primaryButtonClasses, isDark, mutedTextClasses } =
    useGameThemeContext();
  const { leaveRoom, resetRoom } = useRoomContext();
  const { soundLevel } = useVolumeStateContext();

  const handleReset = () => {
    playGameSound("tap", soundLevel);
    resetGame();
  };

  const handleLeave = () => {
    playGameSound("tap", soundLevel);
    leaveRoom();
    resetRoom();
  };

  return (
    <div className="space-y-3">
      <div
        className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 border ${
          isDark ? "bg-zinc-800/70 border-zinc-700/70" : "bg-stone-50 border-stone-200"
        }`}
      >
        <span className={`text-xs font-medium ${mutedTextClasses}`}>Current turn</span>
        <div className="flex items-center gap-2">
          <span
            className={`w-3 h-3 rounded-full border ${
              turn === "white"
                ? "bg-stone-100 border-zinc-400"
                : "bg-zinc-800 border-zinc-500"
            }`}
          />
          <span className="text-sm font-semibold capitalize">{turn}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleReset}
          className={`flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${primaryButtonClasses}`}
        >
          <RotateCcw className="w-4 h-4" />
          <span>New Game</span>
        </button>

        <Link to="/" className="block">
          <button
            type="button"
            onClick={handleLeave}
            className={`w-full flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${buttonClasses}`}
          >
            <LogOut className="w-4 h-4" />
            <span>Home</span>
          </button>
        </Link>
      </div>
    </div>
  );
};

export default Controls;
