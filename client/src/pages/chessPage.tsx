import React, { useEffect, useState, useCallback } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Sun,
  Moon,
  Copy,
  Check,
  Settings,
  Palette,
  Volume2,
  VolumeX,
  AlertTriangle,
  Trophy,
} from "lucide-react";
import Chessboard, { type GameStatus } from "../components/ChessBoard";
import Controls from "../components/Control";
import PlayerCard from "../components/playerCard";
import BoardThemePicker from "../components/BoardThemePicker";
import { useGameThemeContext } from "../context/themeContext";
import { useBoardStateContext } from "../context/boardContext";
import { useGameModeContext } from "../context/gameModeContext";
import { usePlayerNameContext } from "../context/playerName";
import { usePoitnsContext } from "../context/pointsContext";
import { useVolumeStateContext } from "../context/volumeContext";
import { playGameSound } from "../utils/soundEffects";
import { useRoomContext } from "../context/roomContext";

const PlayChess: React.FC = () => {
  const { isDark, toggleTheme, cardClasses, buttonClasses, mutedTextClasses } =
    useGameThemeContext();
  const { turn, resetGame } = useBoardStateContext();
  const { setGameMode } = useGameModeContext();
  const { player1Name, setPlayer1Name, player2Name, setPlayer2Name } =
    usePlayerNameContext();
  const { blackPoints, whitePoints } = usePoitnsContext();
  const { soundLevel, setSoundLevel } = useVolumeStateContext();
  const { leaveRoom, resetRoom } = useRoomContext();

  const location = useLocation();
  const { roomCode } = useParams<{ roomCode?: string }>();
  const [copied, setCopied] = useState(false);
  const [lastNonZeroVolume, setLastNonZeroVolume] = useState(
    soundLevel > 0 ? soundLevel : 50
  );
  const [gameStatus, setGameStatus] = useState<GameStatus>({
    inCheck: false,
    gameOver: false,
    winner: null,
  });

  useEffect(() => {
    if (soundLevel > 0) setLastNonZeroVolume(soundLevel);
  }, [soundLevel]);

  useEffect(() => {
    if (location.pathname === "/play") {
      if (!player1Name || player1Name === "Player 1") setPlayer1Name("White");
      if (!player2Name || player2Name === "Player 2") setPlayer2Name("Black");
      setGameMode("offline");
    } else if (roomCode) {
      setGameMode("multi");
    }
  }, [
    location.pathname,
    roomCode,
    setGameMode,
    player1Name,
    player2Name,
    setPlayer1Name,
    setPlayer2Name,
  ]);

  const handleStatusChange = useCallback((status: GameStatus) => {
    setGameStatus(status);
  }, []);

  const copyRoomCode = async () => {
    if (!roomCode) return;
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors on non-HTTPS origins
    }
  };

  const toggleMute = () => {
    if (soundLevel > 0) {
      setLastNonZeroVolume(soundLevel);
      setSoundLevel(0);
    } else {
      const next = lastNonZeroVolume > 0 ? lastNonZeroVolume : 50;
      setSoundLevel(next);
      playGameSound("tap", next);
    }
  };

  const handleLeaveRoom = () => {
    if (roomCode) {
      leaveRoom();
      resetRoom();
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-3 sm:px-6 lg:px-8 py-4 lg:py-6">
      <div className="w-full max-w-[1060px] flex flex-col lg:flex-row items-center lg:items-stretch justify-center gap-5 lg:gap-7">
        {/* Left: Chessboard */}
        <div className="w-full lg:flex-1 flex items-center justify-center">
          <Chessboard onStatusChange={handleStatusChange} />
        </div>

        {/* Right: Players, Status, Controls & Quick Settings */}
        <aside className="w-full max-w-[min(94vw,640px)] lg:max-w-none lg:w-[340px] xl:w-[360px] shrink-0 flex flex-col gap-3.5">
          {/* Top Bar */}
          <div
            className={`rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-sm ${cardClasses}`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Link to="/" onClick={handleLeaveRoom}>
                <button
                  type="button"
                  className={`p-2 rounded-xl border transition-colors cursor-pointer ${buttonClasses}`}
                  aria-label="Back to home"
                  title="Back to home"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </Link>

              {roomCode ? (
                <button
                  type="button"
                  onClick={copyRoomCode}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-mono font-semibold transition-colors cursor-pointer truncate ${buttonClasses}`}
                  title="Copy room code"
                >
                  <span>Room #{roomCode}</span>
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                  )}
                </button>
              ) : (
                <span className={`text-sm font-semibold truncate px-1 ${mutedTextClasses}`}>
                  Local Match
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={toggleMute}
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${buttonClasses}`}
                aria-label={soundLevel > 0 ? "Mute sounds" : "Unmute sounds"}
                title={soundLevel > 0 ? "Mute sounds" : "Unmute sounds"}
              >
                {soundLevel > 0 ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${buttonClasses}`}
                aria-label="Toggle appearance"
                title="Toggle appearance"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <Link to="/settings">
                <button
                  type="button"
                  className={`p-2 rounded-xl border transition-colors cursor-pointer ${buttonClasses}`}
                  aria-label="Full settings"
                  title="Settings"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </Link>
            </div>
          </div>

          {/* Match Status Banner (Check / Game Over) */}
          {gameStatus.gameOver ? (
            <div
              className={`rounded-2xl border px-4 py-3 flex items-center gap-3 ${
                isDark
                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-200"
                  : "bg-emerald-50 border-emerald-300 text-emerald-900"
              }`}
            >
              <Trophy className="w-5 h-5 shrink-0 text-emerald-500" />
              <div className="text-sm font-semibold">
                {gameStatus.winner
                  ? `Game over — ${gameStatus.winner === "white" ? "White" : "Black"} wins!`
                  : "Game over!"}
              </div>
            </div>
          ) : gameStatus.inCheck ? (
            <div
              className={`rounded-2xl border px-4 py-2.5 flex items-center gap-2.5 ${
                isDark
                  ? "bg-amber-500/15 border-amber-500/40 text-amber-200"
                  : "bg-amber-50 border-amber-300 text-amber-900"
              }`}
            >
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
              <span className="text-sm font-semibold capitalize">{turn} is in check!</span>
            </div>
          ) : null}

          {/* Players & Controls Card */}
          <div className={`rounded-2xl border p-4 shadow-sm flex flex-col gap-3 ${cardClasses}`}>
            <div className="flex flex-col gap-2.5">
              <PlayerCard
                name={player2Name || "Black"}
                points={blackPoints}
                isTurn={turn === "black" && !gameStatus.gameOver}
                color="black"
              />
              <PlayerCard
                name={player1Name || "White"}
                points={whitePoints}
                isTurn={turn === "white" && !gameStatus.gameOver}
                color="white"
              />
            </div>

            <div className={`pt-3 border-t ${isDark ? "border-zinc-800" : "border-stone-200"}`}>
              <Controls resetGame={resetGame || (() => {})} turn={turn} />
            </div>
          </div>

          {/* Board Theme & Sound Settings Card */}
          <div className={`rounded-2xl border p-4 shadow-sm space-y-4 mt-auto ${cardClasses}`}>
            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <Palette className={`w-4 h-4 ${mutedTextClasses}`} />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  Board Theme
                </span>
              </div>
              <BoardThemePicker />
            </div>

            <div className={`pt-3.5 border-t ${isDark ? "border-zinc-800" : "border-stone-200"}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {soundLevel > 0 ? (
                    <Volume2 className={`w-4 h-4 ${mutedTextClasses}`} />
                  ) : (
                    <VolumeX className={`w-4 h-4 ${mutedTextClasses}`} />
                  )}
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Sound Effects
                  </span>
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
                aria-label="Sound effects volume"
                className="w-full h-2 rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, #059669 0%, #059669 ${soundLevel}%, ${
                    isDark ? "#3f3f46" : "#e7e5e4"
                  } ${soundLevel}%, ${isDark ? "#3f3f46" : "#e7e5e4"} 100%)`,
                }}
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default PlayChess;
