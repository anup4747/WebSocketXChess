import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";

type PlayerColor = "white" | "black";

interface RoomCreatedPayload {
  roomCode: string;
}

interface RoomJoinedPayload {
  roomCode: string;
  color: PlayerColor;
  players: Array<{ socketId: string; playerName: string; color: PlayerColor }>;
}

interface PlayerJoinedPayload {
  socketId: string;
  playerName: string;
  color: PlayerColor;
}

interface MakeMovePayload {
  roomCode: string;
  board: (import("../types/types").Piece | null)[][];
  turn: PlayerColor;
  selected: { row: number; col: number } | null;
}

export interface RoomErrorPayload {
  code: "ROOM_NOT_FOUND" | "ROOM_FULL" | "INVALID_REQUEST";
  message: string;
}

interface ServerToClientEvents {
  updateBoard: (data: {
    board: (import("../types/types").Piece | null)[][];
    turn: PlayerColor;
    selected: { row: number; col: number } | null;
  }) => void;
  playerJoined: (payload: PlayerJoinedPayload) => void;
  roomCreated: (payload: RoomCreatedPayload) => void;
  roomJoined: (payload: RoomJoinedPayload) => void;
  playerLeft: (socketId: string) => void;
  error: (payload: RoomErrorPayload) => void;
  bothReady: (payload: {
    roomCode: string;
    players: Array<{ socketId: string; playerName: string; color: PlayerColor }>;
  }) => void;
}

interface ClientToServerEvents {
  makeMove: (moveData: MakeMovePayload) => void;
  joinRoom: (payload: { roomCode: string; playerName: string }) => void;
  leaveRoom: (roomCode: string) => void;
  createRoom: (playerName?: string) => void;
}

interface SocketContextType {
  socket: Socket<ServerToClientEvents, ClientToServerEvents> | null;
  isConnected: boolean;
  connectionError: string | null;
  serverUrl: string;
  createRoom: (playerName?: string) => boolean;
  joinRoom: (roomCode: string, playerName: string) => boolean;
  leaveRoom: (roomCode: string) => void;
  sendEvent: <K extends keyof ClientToServerEvents>(
    eventName: K,
    payload: Parameters<ClientToServerEvents[K]>[0]
  ) => void;
}

const SocketIOContext = createContext<SocketContextType | undefined>(undefined);

const resolveServerUrl = (): string => {
  const configured = (import.meta.env.VITE_SERVER_URL as string | undefined)?.trim();
  if (configured && !configured.includes("0.0.0.0")) {
    return configured.replace(/\/+$/, "");
  }
  return `${window.location.protocol}//${window.location.hostname}:3000`;
};

export const useSocketIO = () => {
  const context = useContext(SocketIOContext);
  if (!context) {
    throw new Error("useSocketIO must be used within a SocketIOProvider");
  }
  return context;
};

export const SocketIOProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const serverUrl = resolveServerUrl();

  useEffect(() => {
    const newSocket = io(serverUrl, {
      reconnectionAttempts: 5,
      timeout: 5000,
    });
    setSocket(newSocket);

    newSocket.on("connect", () => {
      setIsConnected(true);
      setConnectionError(null);
    });

    newSocket.on("disconnect", () => {
      setIsConnected(false);
    });

    newSocket.on("connect_error", () => {
      setIsConnected(false);
      setConnectionError(`Can't reach the game server at ${serverUrl}.`);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [serverUrl]);

  const createRoom = useCallback(
    (playerName?: string) => {
      if (socket && socket.connected) {
        socket.emit("createRoom", playerName);
        return true;
      }
      return false;
    },
    [socket]
  );

  const joinRoom = useCallback(
    (roomCode: string, playerName: string) => {
      if (socket && socket.connected) {
        socket.emit("joinRoom", { roomCode, playerName });
        return true;
      }
      return false;
    },
    [socket]
  );

  const leaveRoom = useCallback(
    (roomCode: string) => {
      if (socket && socket.connected) {
        socket.emit("leaveRoom", roomCode);
      }
    },
    [socket]
  );

  const sendEvent = useCallback(
    <K extends keyof ClientToServerEvents>(
      eventName: K,
      payload: Parameters<ClientToServerEvents[K]>[0]
    ) => {
      if (socket && socket.connected) {
        (socket.emit as (event: string, data: unknown) => void)(eventName, payload);
      }
    },
    [socket]
  );

  return (
    <SocketIOContext.Provider
      value={{
        socket,
        isConnected,
        connectionError,
        serverUrl,
        createRoom,
        joinRoom,
        leaveRoom,
        sendEvent,
      }}
    >
      {children}
    </SocketIOContext.Provider>
  );
};
