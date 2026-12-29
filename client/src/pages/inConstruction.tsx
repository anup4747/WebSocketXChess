import React from "react";
import { Link } from "react-router-dom";
import { Bot, ArrowLeft, Play } from "lucide-react";
import { useGameThemeContext } from "../context/themeContext";

const InConstuction: React.FC = () => {
  const { cardClasses, buttonClasses, primaryButtonClasses, mutedTextClasses } =
    useGameThemeContext();

  return (
    <div className="min-h-screen w-full flex flex-col justify-center items-center px-4 py-8">
      <div className={`w-full max-w-md rounded-2xl border p-7 text-center shadow-xl ${cardClasses}`}>
        <div className="w-12 h-12 rounded-2xl bg-emerald-600/15 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <Bot className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight mb-2">
          Computer Opponent Coming Soon
        </h1>
        <p className={`text-sm mb-6 ${mutedTextClasses}`}>
          In the meantime, play a quick local game or invite a friend with a room code.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link to="/play" className="flex-1">
            <button
              type="button"
              className={`w-full px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${primaryButtonClasses}`}
            >
              <Play className="w-4 h-4" />
              <span>Play Now</span>
            </button>
          </Link>
          <Link to="/" className="flex-1">
            <button
              type="button"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${buttonClasses}`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home</span>
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default InConstuction;
