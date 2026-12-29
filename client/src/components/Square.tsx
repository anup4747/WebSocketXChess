import React from "react";
import type { ExtendedSquareProps } from "../types/types";
import { useGameThemeContext } from "../context/themeContext";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

const Square: React.FC<ExtendedSquareProps> = ({
  row,
  col,
  piece,
  onClick,
  isValidMove,
  isSelected,
  className,
}) => {
  const isLight = (row + col) % 2 === 0;
  const { boardThemeConfig } = useGameThemeContext();

  const baseBg = isLight ? boardThemeConfig.lightSquare : boardThemeConfig.darkSquare;
  const coordColor = isLight ? boardThemeConfig.coordLight : boardThemeConfig.coordDark;
  const showRank = col === 0;
  const showFile = row === 7;
  const isCapture = Boolean(isValidMove && piece);

  return (
    <button
      type="button"
      onClick={() => onClick(row, col)}
      aria-label={`${FILES[col]}${8 - row}${piece ? ` ${piece.color} ${piece.type}` : ""}`}
      style={{ backgroundColor: baseBg }}
      className={`relative w-full aspect-square flex items-center justify-center select-none cursor-pointer transition-[filter] duration-150 hover:brightness-[0.96] focus:outline-none ${className || ""}`}
    >
      {isSelected && (
        <span
          className="absolute inset-0 pointer-events-none transition-opacity duration-150"
          style={{ backgroundColor: boardThemeConfig.selectedBg }}
        />
      )}

      {showRank && (
        <span
          style={{ color: coordColor }}
          className="absolute top-0.5 left-1 text-[10px] sm:text-xs font-bold leading-none pointer-events-none opacity-85"
        >
          {8 - row}
        </span>
      )}

      {showFile && (
        <span
          style={{ color: coordColor }}
          className="absolute bottom-0.5 right-1 text-[10px] sm:text-xs font-bold leading-none pointer-events-none opacity-85"
        >
          {FILES[col]}
        </span>
      )}

      {piece?.image ? (
        <img
          src={piece.image}
          alt={`${piece.color} ${piece.type}`}
          draggable={false}
          className={`relative z-10 w-[82%] h-[82%] object-contain transition-transform duration-150 pointer-events-none ${
            isSelected ? "scale-105 -translate-y-0.5 drop-shadow-md" : ""
          }`}
        />
      ) : piece ? (
        <span className="relative z-10 text-xs font-semibold text-zinc-900">
          {piece.color} {piece.type}
        </span>
      ) : null}

      {isValidMove && !isCapture && (
        <span
          style={{ backgroundColor: boardThemeConfig.validDot }}
          className="absolute z-20 w-[30%] h-[30%] rounded-full pointer-events-none transition-transform duration-150"
        />
      )}

      {isCapture && (
        <span
          style={{ borderColor: boardThemeConfig.captureRing }}
          className="absolute inset-[6%] z-20 rounded-full border-[4px] sm:border-[5px] pointer-events-none"
        />
      )}
    </button>
  );
};

export default Square;
