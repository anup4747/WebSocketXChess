import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useGameThemeContext } from "../context/themeContext";

const PageNotFound: React.FC = () => {
  const { cardClasses, primaryButtonClasses, mutedTextClasses } = useGameThemeContext();

  return (
    <div className="min-h-screen w-full flex flex-col justify-center items-center px-4 py-8">
      <div className={`w-full max-w-md rounded-2xl border p-7 text-center shadow-xl ${cardClasses}`}>
        <p className="text-4xl font-bold text-emerald-600 mb-2">404</p>
        <h1 className="text-xl font-bold mb-1.5">We couldn't find that page</h1>
        <p className={`text-sm mb-6 ${mutedTextClasses}`}>
          Head back home to start a new game or join a room.
        </p>
        <Link to="/">
          <button
            type="button"
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${primaryButtonClasses}`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back Home</span>
          </button>
        </Link>
      </div>
    </div>
  );
};

export default PageNotFound;
