import React from "react";
import { Link } from "react-router-dom";
import { Crown, Users, Play, Bot, Settings, Sun, Moon, Palette } from "lucide-react";
import { useGameThemeContext } from "../context/themeContext";
import { useGameModeContext } from "../context/gameModeContext";
import BoardThemePicker from "../components/BoardThemePicker";

const Menu: React.FC = () => {
  const {
    isDark,
    buttonClasses,
    cardClasses,
    primaryButtonClasses,
    toggleTheme,
    mutedTextClasses,
  } = useGameThemeContext();
  const { setGameMode } = useGameModeContext();

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <Crown className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight">Play Chess</span>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/settings" aria-label="Settings">
              <button
                type="button"
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${buttonClasses}`}
                title="Settings"
              >
                <Settings className="w-4 h-4" />
              </button>
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${buttonClasses}`}
              aria-label="Toggle light or dark mode"
              title="Toggle appearance"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <div className={`rounded-2xl border p-6 sm:p-7 shadow-xl transition-colors duration-200 ${cardClasses}`}>
          <div className="text-center mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-1.5">
              Jump into a game anytime
            </h1>
            <p className={`text-sm ${mutedTextClasses}`}>
              No sign-up, no timers required. Just pick a board and play with anyone.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Link to="/play" onClick={() => setGameMode("offline")}>
              <button
                type="button"
                className={`w-full px-4 py-3.5 rounded-xl font-semibold text-sm sm:text-base flex items-center justify-between transition-all cursor-pointer ${primaryButtonClasses}`}
              >
                <span className="flex items-center gap-3">
                  <Play className="w-5 h-5" />
                  <span>Play on This Device</span>
                </span>
                <span className="text-xs opacity-85 font-normal">Instant</span>
              </button>
            </Link>

            <Link to="/rooms">
              <button
                type="button"
                className={`w-full px-4 py-3.5 rounded-xl border font-semibold text-sm sm:text-base flex items-center justify-between transition-colors cursor-pointer ${buttonClasses}`}
              >
                <span className="flex items-center gap-3">
                  <Users className="w-5 h-5" />
                  <span>Play with a Friend</span>
                </span>
                <span className={`text-xs font-normal ${mutedTextClasses}`}>Room code</span>
              </button>
            </Link>

            <Link to="/bot">
              <button
                type="button"
                className={`w-full px-4 py-3 rounded-xl border font-medium text-sm flex items-center justify-between transition-colors cursor-pointer ${buttonClasses}`}
              >
                <span className="flex items-center gap-3">
                  <Bot className="w-4 h-4" />
                  <span>Play vs Computer</span>
                </span>
                <span className={`text-xs ${mutedTextClasses}`}>Soon</span>
              </button>
            </Link>
          </div>

          <div className={`mt-6 pt-5 border-t ${isDark ? "border-zinc-800" : "border-stone-200"}`}>
            <div className="flex items-center gap-2 mb-3">
              <Palette className={`w-4 h-4 ${mutedTextClasses}`} />
              <span className="text-xs font-semibold uppercase tracking-wide">
                Pick Your Board Style
              </span>
            </div>
            <BoardThemePicker />
          </div>
        </div>

        <p className={`text-center text-xs mt-5 ${mutedTextClasses}`}>
          Share a room link with friends to start playing in seconds.
        </p>
      </div>
    </div>
  );
};

export default Menu;
