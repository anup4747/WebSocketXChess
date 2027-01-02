import Square from "./Square";
import type { Color, Piece } from "../types/types";
import React, { useEffect, useState } from "react";
import { useGameThemeContext } from "../context/themeContext";
import { useBoardStateContext } from "../context/boardContext";
import { calculatePoints, usePoitnsContext } from "../context/pointsContext";
import { useVolumeStateContext } from "../context/volumeContext";
import { playGameSound, preloadGameSounds } from "../utils/soundEffects";
import { useGameModeContext } from "../context/gameModeContext";
import { useRoomContext } from "../context/roomContext";
import { useSocketIO } from "../context/SocketIOContext";

export interface GameStatus {
  inCheck: boolean;
  gameOver: boolean;
  winner: Color | null;
}

interface ChessboardProps {
  onStatusChange?: (status: GameStatus) => void;
}

const Chessboard: React.FC<ChessboardProps> = ({ onStatusChange }) => {
  const { boardThemeConfig } = useGameThemeContext();
  const { soundLevel } = useVolumeStateContext();
  const [validMoves, setValidMoves] = useState<{ row: number; col: number }[]>([]);
  const [checkedKing, setCheckedKing] = useState<{ row: number; col: number } | null>(null);
  const { setBlackPoints, setWhitePoints } = usePoitnsContext();
  const { board, turn, selected, updateBoard } = useBoardStateContext();
  const { gameMode } = useGameModeContext();
  const { playerColor, generatedRoomCode } = useRoomContext();
  const { sendEvent } = useSocketIO();
  const isFlipped = gameMode === "multi" && playerColor === "black";
  const displayedBoard = isFlipped
    ? board.map((row) => [...row].reverse()).reverse()
    : board;

  const sendMove = (newBoard: (Piece | null)[][], nextTurn: Color) => {
    if (gameMode !== "multi" || !generatedRoomCode) return;
    sendEvent("makeMove", {
      roomCode: generatedRoomCode,
      board: newBoard,
      turn: nextTurn,
      selected: null,
    });
  };

  useEffect(() => {
    preloadGameSounds();
  }, []);

  useEffect(() => {
    const { whitePoints, blackPoints } = calculatePoints(board);
    setWhitePoints(whitePoints);
    setBlackPoints(blackPoints);

    const whiteKing = findKing(board, "white");
    const blackKing = findKing(board, "black");

    if (!whiteKing || !blackKing) {
      setCheckedKing(null);
      onStatusChange?.({
        inCheck: false,
        gameOver: true,
        winner: whiteKing ? "white" : blackKing ? "black" : null,
      });
      return;
    }

    const kingInCheck = isKingInCheck(board, turn);
    const activeKing = turn === "white" ? whiteKing : blackKing;
    setCheckedKing(kingInCheck ? activeKing : null);

    if (kingInCheck && !hasAnyLegalEscape(board, turn)) {
      onStatusChange?.({
        inCheck: true,
        gameOver: true,
        winner: turn === "white" ? "black" : "white",
      });
    } else {
      onStatusChange?.({
        inCheck: kingInCheck,
        gameOver: false,
        winner: null,
      });
    }
  }, [board, turn, setWhitePoints, setBlackPoints, onStatusChange]);

  const selectPieceAt = (row: number, col: number) => {
    if (gameMode === "multi" && (!playerColor || turn !== playerColor)) return;
    const piece = board[row][col];
    if (!piece || piece.color !== turn) {
      setValidMoves([]);
      updateBoard(board, turn, null);
      return;
    }
    const moves = getPieceMoves(row, col, piece, board);
    setValidMoves(moves);
    updateBoard(board, turn, { row, col });
    playGameSound("tap", soundLevel);
  };

  const handleClick = (row: number, col: number) => {
    if (gameMode === "multi" && (!playerColor || turn !== playerColor)) {
      setValidMoves([]);
      return;
    }
    const clickedPiece = board[row][col];

    if (!selected) {
      if (clickedPiece?.color !== turn) {
        setValidMoves([]);
        return;
      }
      selectPieceAt(row, col);
      return;
    }

    // Clicking the same selected piece deselects it
    if (selected.row === row && selected.col === col) {
      setValidMoves([]);
      updateBoard(board, turn, null);
      return;
    }

    const isValid = validMoves.some((move) => move.row === row && move.col === col);
    if (isValid) {
      const targetPiece = board[row][col];
      const isCapture = targetPiece !== null;
      const capturedKing = targetPiece?.type === "king";

      const newBoard = board.map((r) => [...r]);
      newBoard[row][col] = newBoard[selected.row][selected.col];
      newBoard[selected.row][selected.col] = null;

      const nextTurn: Color = turn === "white" ? "black" : "white";
      setValidMoves([]);
      updateBoard(newBoard, nextTurn, null);
      sendMove(newBoard, nextTurn);

      const opponentInCheck = !capturedKing && isKingInCheck(newBoard, nextTurn);
      const isCheckmate = opponentInCheck && !hasAnyLegalEscape(newBoard, nextTurn);

      if (capturedKing || isCheckmate) {
        playGameSound("gameOver", soundLevel);
      } else if (opponentInCheck) {
        playGameSound("check", soundLevel);
      } else if (isCapture) {
        playGameSound("capture", soundLevel);
      } else {
        playGameSound("move", soundLevel);
      }
      return;
    }

    // Friendly switch: let casual players tap another own piece directly
    if (clickedPiece?.color === turn) {
      selectPieceAt(row, col);
      return;
    }

    setValidMoves([]);
    updateBoard(board, turn, null);
  };

  return (
    <div className="w-full flex items-center justify-center">
      <div
        className={`w-full max-w-[min(94vw,calc(100vh-3.5rem),640px)] rounded-xl overflow-hidden border-[5px] sm:border-[6px] shadow-2xl transition-colors duration-200 ${boardThemeConfig.border}`}
      >
        <div className="select-none grid grid-cols-8 gap-0 w-full aspect-square">
          {displayedBoard.map((row, r: number) =>
            row.map((piece, c: number) => {
              const boardRow = isFlipped ? board.length - 1 - r : r;
              const boardCol = isFlipped ? row.length - 1 - c : c;
              return (
              <Square
                key={`${boardRow}-${boardCol}`}
                row={boardRow}
                col={boardCol}
                piece={piece}
                onClick={handleClick}
                selected={selected}
                isValidMove={validMoves.some((move) => move.row === boardRow && move.col === boardCol)}
                isSelected={selected?.row === boardRow && selected?.col === boardCol}
                className={`${
                  checkedKing?.row === boardRow && checkedKing?.col === boardCol
                    ? "ring-inset ring-4 ring-red-500/85"
                    : ""
                } square-${boardRow}-${boardCol}`}
              />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

const getPieceMoves = (
  row: number,
  col: number,
  piece: Piece,
  board: (Piece | null)[][]
): { row: number; col: number }[] => {
  switch (piece.type) {
    case "pawn":
      return getValidPawnMoves(row, col, piece, board);
    case "rook":
      return getValidRookMoves(row, col, piece, board);
    case "knight":
      return getValidKnightMoves(row, col, piece, board);
    case "bishop":
      return getValidBishopMoves(row, col, piece, board);
    case "queen":
      return getValidQueenMoves(row, col, piece, board);
    case "king":
      return getValidKingMoves(row, col, piece, board);
    default:
      return [];
  }
};

const findKing = (
  board: (Piece | null)[][],
  color: Color
): { row: number; col: number } | null => {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece?.type === "king" && piece.color === color) {
        return { row: r, col: c };
      }
    }
  }
  return null;
};

const isKingInCheck = (board: (Piece | null)[][], color: Color): boolean => {
  const king = findKing(board, color);
  if (!king) return false;
  const attacker: Color = color === "white" ? "black" : "white";

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color !== attacker) continue;
      const moves = getPieceMoves(r, c, piece, board);
      if (moves.some((m) => m.row === king.row && m.col === king.col)) {
        return true;
      }
    }
  }
  return false;
};

const hasAnyLegalEscape = (board: (Piece | null)[][], color: Color): boolean => {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color !== color) continue;
      const moves = getPieceMoves(r, c, piece, board);
      for (const move of moves) {
        const nextBoard = board.map((row) => [...row]);
        nextBoard[move.row][move.col] = nextBoard[r][c];
        nextBoard[r][c] = null;
        if (!isKingInCheck(nextBoard, color)) {
          return true;
        }
      }
    }
  }
  return false;
};

const getValidPawnMoves = (
  row: number,
  col: number,
  piece: Piece,
  board: (Piece | null)[][]
): { row: number; col: number }[] => {
  const moves: { row: number; col: number }[] = [];
  const direction = piece.color === "white" ? -1 : 1;
  const startRow = piece.color === "white" ? 6 : 1;
  const nextRow = row + direction;

  if (nextRow < 0 || nextRow >= 8) return moves;

  // forward move (1 square)
  if (board[nextRow][col] === null) {
    moves.push({ row: nextRow, col });
    // forward move (2 squares)
    const twoAhead = row + direction * 2;
    if (row === startRow && twoAhead >= 0 && twoAhead < 8 && board[twoAhead][col] === null) {
      moves.push({ row: twoAhead, col });
    }
  }

  // diagonal captures
  for (const dc of [-1, 1]) {
    const targetCol = col + dc;
    if (targetCol < 0 || targetCol >= 8) continue;
    const target = board[nextRow][targetCol];
    if (target !== null && target.color !== piece.color) {
      moves.push({ row: nextRow, col: targetCol });
    }
  }

  return moves;
};

const getSlidingMoves = (
  row: number,
  col: number,
  piece: Piece,
  board: (Piece | null)[][],
  directions: Array<[number, number]>
): { row: number; col: number }[] => {
  const moves: { row: number; col: number }[] = [];
  for (const [dr, dc] of directions) {
    for (let i = 1; i < 8; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      if (r < 0 || r >= 8 || c < 0 || c >= 8) break;
      const target = board[r][c];
      if (target === null) {
        moves.push({ row: r, col: c });
      } else {
        if (target.color !== piece.color) {
          moves.push({ row: r, col: c });
        }
        break;
      }
    }
  }
  return moves;
};

const getValidRookMoves = (
  row: number,
  col: number,
  piece: Piece,
  board: (Piece | null)[][]
) =>
  getSlidingMoves(row, col, piece, board, [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
  ]);

const getValidBishopMoves = (
  row: number,
  col: number,
  piece: Piece,
  board: (Piece | null)[][]
) =>
  getSlidingMoves(row, col, piece, board, [
    [-1, 1],
    [-1, -1],
    [1, 1],
    [1, -1],
  ]);

const getValidQueenMoves = (
  row: number,
  col: number,
  piece: Piece,
  board: (Piece | null)[][]
) =>
  getSlidingMoves(row, col, piece, board, [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
    [-1, 1],
    [-1, -1],
    [1, 1],
    [1, -1],
  ]);

const getValidKnightMoves = (
  row: number,
  col: number,
  piece: Piece,
  board: (Piece | null)[][]
): { row: number; col: number }[] => {
  const moves: { row: number; col: number }[] = [];
  const offsets = [
    [-2, -1],
    [-2, 1],
    [2, -1],
    [2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
  ];
  for (const [dr, dc] of offsets) {
    const newRow = row + dr;
    const newCol = col + dc;
    if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
      const target = board[newRow][newCol];
      if (target === null || target.color !== piece.color) {
        moves.push({ row: newRow, col: newCol });
      }
    }
  }
  return moves;
};

const getValidKingMoves = (
  row: number,
  col: number,
  piece: Piece,
  board: (Piece | null)[][]
): { row: number; col: number }[] => {
  const moves: { row: number; col: number }[] = [];
  const offsets = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];
  for (const [dr, dc] of offsets) {
    const newRow = row + dr;
    const newCol = col + dc;
    if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
      const target = board[newRow][newCol];
      if (target === null || target.color !== piece.color) {
        moves.push({ row: newRow, col: newCol });
      }
    }
  }
  return moves;
};

export default Chessboard;
