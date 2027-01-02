import React, { createContext, useContext, useEffect, useState } from "react";
import { initialBoard } from "../utils/initialBoardState";
import type { BoardStateContextType } from "../types/types";
import type { Piece, Color } from "../types/types";
import { useSocketIO } from "./SocketIOContext";

const BoardStateContext = createContext<BoardStateContextType | undefined>(
  undefined
);

export const useBoardStateContext = () => {
  const context = useContext(BoardStateContext);
  if (!context) {
    throw new Error(
      "useBoardStateContext must be used within a BoardStateProvider"
    );
  }
  return context;
};

export const BoardStateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [boardState, setBoardState] = useState({
    board: initialBoard,
    selected: null as { row: number; col: number } | null,
    turn: "white" as Color,
  });
  const { socket } = useSocketIO();

  useEffect(() => {
    if (!socket) return;
    const handleUpdateBoard = (payload: {
      board: (Piece | null)[][];
      turn: Color;
      selected: { row: number; col: number } | null;
    }) => {
      setBoardState({
        board: payload.board,
        selected: payload.selected,
        turn: payload.turn,
      });
    };
    socket.on("updateBoard", handleUpdateBoard);
    return () => {
      socket.off("updateBoard", handleUpdateBoard);
    };
  }, [socket]);

  const resetGame = () => {
    setBoardState({ board: initialBoard, selected: null, turn: "white" as Color });
  };

  const updateBoard = (newBoard: (Piece | null)[][], newTurn: Color, newSelected: { row: number; col: number } | null) => {
    setBoardState({ board: newBoard, selected: newSelected, turn: newTurn });
  };

  return (
    <BoardStateContext.Provider
      value={{
        board: boardState.board,
        selected: boardState.selected,
        turn: boardState.turn,
        resetGame,
        updateBoard
      }}
    >
      {children}
    </BoardStateContext.Provider>
  );
};
