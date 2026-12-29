import React from "react";
import {
  Settings,
  ArrowLeft,
  Volume2,
  Music,
  Palette,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useGameThemeContext } from "../context/themeContext";
import { useVolumeStateContext } from "../context/volumeContext";
import BoardThemePicker from "../components/BoardThemePicker";
import type { AppearanceMode } from "../types/types";

const ChessSettingsPage: React.FC = () => {
  const {
    isDark,
    appearanceMode,
    setAppearanceMode,
    cardClasses,
    buttonClasses,
    mutedTextClasses,
  } = useGameThemeContext();

  const { musicLevel, soundLevel, setMusicLevel, setSoundLevel } =
    useVolumeStateContext();

  const appearanceOptions: Array<{
    value: AppearanceMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "Auto", icon: Monitor },
  ];

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <header className="flex items-center justify-between mb-5">
          <Link to="/">
            <button
              type="button"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${buttonClasses}`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home</span>
            </button>
          </Link>
        </header>

        <div className={`rounded-2xl border p-6 sm:p-7 shadow-xl transition-colors duration-200 ${cardClasses}`}>
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto mb-3 shadow-sm">
              <Settings className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight mb-1">Settings</h1>
            <p className={`text-sm ${mutedTextClasses}`}>
              Customize how your board looks and sounds
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Palette className={`w-4 h-4 ${mutedTextClasses}`} />
                <h2 className="text-sm font-semibold">Board Theme</h2>
              </div>
              <BoardThemePicker />
            </div>

            <div>
              <h2 className="text-sm font-semibold mb-2.5">Appearance</h2>
              <div className="grid grid-cols-3 gap-2">
                {appearanceOptions.map((option) => {
                  const active = appearanceMode === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setAppearanceMode(option.value)}
                      className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                        active
                          ? isDark
                            ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                            : "border-emerald-600 bg-emerald-50 text-emerald-800"
                          : buttonClasses
                      }`}
                    >
                      <option.icon className="w-4 h-4" />
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={`space-y-4 pt-4 border-t ${isDark ? "border-zinc-800" : "border-stone-200"}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Music className={`w-4 h-4 ${mutedTextClasses}`} />
                    <span className="text-sm font-medium">Music</span>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      isDark ? "text-emerald-400" : "text-emerald-700"
                    }`}
                  >
                    {musicLevel}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={musicLevel}
                  onChange={(e) => setMusicLevel(parseInt(e.target.value, 10))}
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer slider"
                  style={{
                    background: `linear-gradient(to right, #059669 0%, #059669 ${musicLevel}%, ${
                      isDark ? "#3f3f46" : "#e7e5e4"
                    } ${musicLevel}%, ${isDark ? "#3f3f46" : "#e7e5e4"} 100%)`,
                  }}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Volume2 className={`w-4 h-4 ${mutedTextClasses}`} />
                    <span className="text-sm font-medium">Sound Effects</span>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      isDark ? "text-emerald-400" : "text-emerald-700"
                    }`}
                  >
                    {soundLevel}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={soundLevel}
                  onChange={(e) => setSoundLevel(parseInt(e.target.value, 10))}
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer slider"
                  style={{
                    background: `linear-gradient(to right, #059669 0%, #059669 ${soundLevel}%, ${
                      isDark ? "#3f3f46" : "#e7e5e4"
                    } ${soundLevel}%, ${isDark ? "#3f3f46" : "#e7e5e4"} 100%)`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChessSettingsPage;
