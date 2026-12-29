import React, { useState, useEffect } from "react";
import {
  Users,
  Plus,
  LogIn,
  Moon,
  Sun,
  Copy,
  Check,
  ArrowLeft,
  Link2,
  Loader2,
  Wifi,
  WifiOff,
  AlertCircle,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useGameThemeContext } from "../context/themeContext";
import { useRoomContext } from "../context/roomContext";
import { usePlayerNameContext } from "../context/playerName";

const ChessRoomMenu: React.FC = () => {
  const { roomCode: urlRoomCode } = useParams<{ roomCode?: string }>();
  const [mode, setMode] = useState<"menu" | "join">(urlRoomCode ? "join" : "menu");
  const [roomCode, setRoomCode] = useState(urlRoomCode || "");
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const {
    isDark,
    toggleTheme,
    cardClasses,
    primaryButtonClasses,
    buttonClasses,
    inputClasses,
    mutedTextClasses,
  } = useGameThemeContext();

  const {
    generatedRoomCode,
    roomError,
    clearRoomError,
    isWaitingForServer,
    isConnected,
    connectionError,
    createRoom,
    joinRoom,
    leaveRoom,
    resetRoom,
  } = useRoomContext();

  const { player1Name, setPlayer1Name } = usePlayerNameContext();

  useEffect(() => {
    if (urlRoomCode) {
      setRoomCode(urlRoomCode);
      setMode("join");
    }
  }, [urlRoomCode]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlayer1Name(e.target.value);
    if (roomError) clearRoomError();
  };

  const handleCreateRoom = () => {
    const name = player1Name.trim() || "Player 1";
    if (!player1Name.trim()) setPlayer1Name(name);
    setIsCreating(true);
    createRoom(name);
  };

  const handleJoinRoom = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const name = player1Name.trim() || "Player 2";
    if (!player1Name.trim()) setPlayer1Name(name);
    setIsCreating(false);
    joinRoom(roomCode, name);
  };

  const copyText = async (text: string, setFlag: (val: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setFlag(true);
      setTimeout(() => setFlag(false), 1800);
    } catch {
      // Clipboard may be blocked on non-HTTPS LAN origins
    }
  };

  const shareUrl = generatedRoomCode
    ? `${window.location.origin}/join/${generatedRoomCode}`
    : "";

  const resetMenu = () => {
    leaveRoom();
    setMode("menu");
    setRoomCode("");
    setCopiedCode(false);
    setCopiedLink(false);
    setIsCreating(false);
    resetRoom();
  };

  const activeError = roomError || (!isConnected ? connectionError : null);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <header className="flex items-center justify-between mb-5">
          <Link to="/">
            <button
              type="button"
              onClick={resetMenu}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${buttonClasses}`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home</span>
            </button>
          </Link>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border ${
                isConnected
                  ? isDark
                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                    : "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : isDark
                  ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                  : "bg-amber-50 border-amber-200 text-amber-700"
              }`}
            >
              {isConnected ? (
                <Wifi className="w-3.5 h-3.5" />
              ) : (
                <WifiOff className="w-3.5 h-3.5" />
              )}
              <span>{isConnected ? "Online" : "Offline"}</span>
            </span>

            <button
              type="button"
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${buttonClasses}`}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <div className={`rounded-2xl border p-6 sm:p-7 shadow-xl transition-colors duration-200 ${cardClasses}`}>
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto mb-3 shadow-sm">
              <Users className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight mb-1">
              Play with a Friend
            </h1>
            <p className={`text-sm ${mutedTextClasses}`}>
              Create a room code or paste a friend's code to jump straight in.
            </p>
          </div>

          {activeError && (
            <div
              role="alert"
              className={`mb-4 flex items-start gap-2.5 rounded-xl border p-3 text-sm ${
                isDark
                  ? "bg-red-500/10 border-red-500/30 text-red-300"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{activeError}</span>
            </div>
          )}

          {generatedRoomCode ? (
            <div className="space-y-4">
              <div
                className={`rounded-xl p-5 border text-center ${
                  isDark
                    ? "bg-emerald-500/10 border-emerald-500/30"
                    : "bg-emerald-50 border-emerald-200"
                }`}
              >
                <p
                  className={`text-xs font-semibold uppercase tracking-wide mb-2 ${
                    isDark ? "text-emerald-400" : "text-emerald-700"
                  }`}
                >
                  {isCreating ? "Room Ready — Share This Code" : "Joined Room"}
                </p>

                <div className="flex items-center justify-center gap-2 mb-3">
                  <div
                    className={`px-4 py-2.5 rounded-xl font-mono text-2xl sm:text-3xl font-bold tracking-[0.2em] ${
                      isDark ? "bg-zinc-900 text-white" : "bg-white text-zinc-900 border border-stone-200"
                    }`}
                  >
                    {generatedRoomCode}
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(generatedRoomCode, setCopiedCode)}
                    className={`p-3 rounded-xl border transition-colors cursor-pointer ${buttonClasses}`}
                    title="Copy room code"
                    aria-label="Copy room code"
                  >
                    {copiedCode ? (
                      <Check className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <Copy className="w-5 h-5" />
                    )}
                  </button>
                </div>

                {shareUrl && (
                  <button
                    type="button"
                    onClick={() => copyText(shareUrl, setCopiedLink)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${buttonClasses}`}
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Invite link copied!</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="w-3.5 h-3.5" />
                        <span>Copy invite link</span>
                      </>
                    )}
                  </button>
                )}

                <p className={`text-xs mt-4 ${mutedTextClasses}`}>
                  Waiting for your friend to join<span className="dot">.</span>
                  <span className="dot">.</span>
                  <span className="dot">.</span>
                </p>
              </div>

              <button
                type="button"
                onClick={resetMenu}
                className={`w-full px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${buttonClasses}`}
              >
                Cancel & Leave Room
              </button>
            </div>
          ) : mode === "menu" ? (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="player-name"
                  className="block text-xs font-semibold uppercase tracking-wide mb-1.5"
                >
                  Your Nickname
                </label>
                <input
                  id="player-name"
                  type="text"
                  value={player1Name}
                  onChange={handleNameChange}
                  placeholder="Optional — e.g. Alex"
                  className={`w-full px-3.5 py-3 rounded-xl border text-sm transition-colors ${inputClasses}`}
                  maxLength={20}
                />
              </div>

              <button
                type="button"
                onClick={handleCreateRoom}
                disabled={isWaitingForServer}
                className={`w-full px-4 py-3.5 rounded-xl font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${primaryButtonClasses}`}
              >
                {isWaitingForServer ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Creating room...</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    <span>Create New Room</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  clearRoomError();
                  setMode("join");
                }}
                className={`w-full px-4 py-3 rounded-xl border font-medium text-sm sm:text-base flex items-center justify-center gap-2 transition-colors cursor-pointer ${buttonClasses}`}
              >
                <LogIn className="w-4 h-4" />
                <span>I Have a Room Code</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleJoinRoom} className="space-y-4">
              <div>
                <label
                  htmlFor="join-name"
                  className="block text-xs font-semibold uppercase tracking-wide mb-1.5"
                >
                  Your Nickname
                </label>
                <input
                  id="join-name"
                  type="text"
                  value={player1Name}
                  onChange={handleNameChange}
                  placeholder="Optional — e.g. Sam"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-colors ${inputClasses}`}
                  maxLength={20}
                />
              </div>

              <div>
                <label
                  htmlFor="room-code"
                  className="block text-xs font-semibold uppercase tracking-wide mb-1.5"
                >
                  6-Digit Room Code
                </label>
                <input
                  id="room-code"
                  type="text"
                  inputMode="numeric"
                  value={roomCode}
                  onChange={(e) => {
                    clearRoomError();
                    setRoomCode(e.target.value.replace(/\s+/g, "").slice(0, 6));
                  }}
                  placeholder="123456"
                  className={`w-full px-3.5 py-3 rounded-xl border font-mono text-lg tracking-[0.2em] text-center transition-colors ${inputClasses}`}
                  maxLength={6}
                />
              </div>

              <button
                type="submit"
                disabled={!roomCode.trim() || isWaitingForServer}
                className={`w-full px-4 py-3.5 rounded-xl font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${primaryButtonClasses}`}
              >
                {isWaitingForServer ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Joining...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    <span>Join Game</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={resetMenu}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${buttonClasses}`}
              >
                Back
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChessRoomMenu;
