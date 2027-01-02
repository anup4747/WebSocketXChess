import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { usePlayerNameContext } from "./playerName";
import { useGameModeContext } from "./gameModeContext";
import { useSocketIO } from "./SocketIOContext";

interface RoomContextType {
  generatedRoomCode: string;
  setGeneratedRoomCode: (code: string) => void;
  roomError: string | null;
  clearRoomError: () => void;
  isWaitingForServer: boolean;
  isConnected: boolean;
  connectionError: string | null;
  playerColor: "white" | "black" | null;
  createRoom: (playerName: string) => boolean;
  joinRoom: (code: string, playerName: string) => boolean;
  leaveRoom: () => void;
  resetRoom: () => void;
}

const RoomContext = createContext<RoomContextType | undefined>(undefined);

export const useRoomContext = () => {
  const ctx = useContext(RoomContext);
  if (!ctx) throw new Error("useRoomContext must be used within RoomProvider");
  return ctx;
};

export const RoomProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    socket,
    isConnected,
    connectionError,
    createRoom: createRoomEmit,
    joinRoom: joinRoomEmit,
    leaveRoom: leaveRoomEmit,
  } = useSocketIO();
  const [generatedRoomCode, setGeneratedRoomCode] = useState("");
  const [roomError, setRoomError] = useState<string | null>(null);
  const [isWaitingForServer, setIsWaitingForServer] = useState(false);
  const [playerColor, setPlayerColor] = useState<"white" | "black" | null>(null);
  const navigate = useNavigate();
  const { setPlayer1Name, setPlayer2Name } = usePlayerNameContext();
  const { setGameMode } = useGameModeContext();

  const clearRoomError = useCallback(() => setRoomError(null), []);

  useEffect(() => {
    if (!socket) return;

    const handleRoomCreated = (payload: { roomCode: string }) => {
      setGeneratedRoomCode(payload.roomCode);
      setRoomError(null);
      setIsWaitingForServer(false);
    };

    const handleRoomJoined = (payload: {
      roomCode: string;
      color?: "white" | "black";
      players?: Array<{ socketId: string; playerName: string; color: "white" | "black" }>;
    }) => {
      setGeneratedRoomCode(payload.roomCode);
      setRoomError(null);
      setIsWaitingForServer(false);
      if (payload.color) setPlayerColor(payload.color);
      if (payload.players && payload.players.length) {
        const white = payload.players.find((p) => p.color === "white");
        const black = payload.players.find((p) => p.color === "black");
        if (white?.playerName) setPlayer1Name(white.playerName);
        if (black?.playerName) setPlayer2Name(black.playerName);
      }
    };

    const handleBothReady = (payload: {
      roomCode: string;
      players: Array<{ socketId: string; playerName: string; color: "white" | "black" }>;
    }) => {
      const white = payload.players.find((p) => p.color === "white");
      const black = payload.players.find((p) => p.color === "black");
      if (white?.playerName) setPlayer1Name(white.playerName);
      if (black?.playerName) setPlayer2Name(black.playerName);
      setGameMode("multi");
      setIsWaitingForServer(false);
      navigate(`/room/${payload.roomCode}`);
    };

    const handlePlayerLeft = () => {
      setGeneratedRoomCode("");
      setIsWaitingForServer(false);
      setPlayerColor(null);
      navigate("/", { replace: true });
    };

    const handleDisconnect = () => {
      if (generatedRoomCode) {
        setGeneratedRoomCode("");
        setPlayerColor(null);
        navigate("/", { replace: true });
      }
    };

    const handleError = (message: { message: string }) => {
      setRoomError(message.message || "Something went wrong with that room.");
      setIsWaitingForServer(false);
    };

    socket.on("roomCreated", handleRoomCreated);
    socket.on("roomJoined", handleRoomJoined);
    socket.on("bothReady", handleBothReady);
    socket.on("playerLeft", handlePlayerLeft);
    socket.on("error", handleError);
    socket.on("disconnect", handleDisconnect);

    return () => {
      socket.off("roomCreated", handleRoomCreated);
      socket.off("roomJoined", handleRoomJoined);
      socket.off("bothReady", handleBothReady);
      socket.off("playerLeft", handlePlayerLeft);
      socket.off("error", handleError);
      socket.off("disconnect", handleDisconnect);
    };
  }, [socket, navigate, setPlayer1Name, setPlayer2Name, setGameMode, generatedRoomCode]);

  const createRoom = useCallback(
    (playerName: string) => {
      setRoomError(null);
      if (!isConnected) {
        setRoomError("Not connected to the game server yet. Make sure the server is running.");
        return false;
      }
      setIsWaitingForServer(true);
      const sent = createRoomEmit(playerName.trim() || "Player");
      if (!sent) {
        setIsWaitingForServer(false);
        setRoomError("Couldn't reach the game server. Please try again.");
      }
      return sent;
    },
    [isConnected, createRoomEmit]
  );

  const joinRoom = useCallback(
    (code: string, playerName: string) => {
      setRoomError(null);
      const cleanCode = code.trim();
      if (!cleanCode) {
        setRoomError("Please enter a 6-digit room code.");
        return false;
      }
      if (!isConnected) {
        setRoomError("Not connected to the game server yet. Make sure the server is running.");
        return false;
      }
      setIsWaitingForServer(true);
      const sent = joinRoomEmit(cleanCode, playerName.trim() || "Player");
      if (!sent) {
        setIsWaitingForServer(false);
        setRoomError("Couldn't reach the game server. Please try again.");
      }
      return sent;
    },
    [isConnected, joinRoomEmit]
  );

  const leaveRoom = useCallback(() => {
    if (generatedRoomCode) {
      leaveRoomEmit(generatedRoomCode);
      setGeneratedRoomCode("");
      setPlayerColor(null);
    }
    setIsWaitingForServer(false);
    setRoomError(null);
  }, [generatedRoomCode, leaveRoomEmit]);

  const resetRoom = useCallback(() => {
    setGeneratedRoomCode("");
    setIsWaitingForServer(false);
    setRoomError(null);
    setPlayerColor(null);
  }, []);

  return (
    <RoomContext.Provider
      value={{
        generatedRoomCode,
        setGeneratedRoomCode,
        roomError,
        clearRoomError,
        isWaitingForServer,
        isConnected,
        connectionError,
        playerColor,
        createRoom,
        joinRoom,
        leaveRoom,
        resetRoom,
      }}
    >
      {children}
    </RoomContext.Provider>
  );
};
