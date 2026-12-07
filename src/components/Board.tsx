import React, { useEffect, useMemo, useState } from 'react';
import type { Chess, Color, Move, Square } from 'chess.js';
import type { LastMoveSquares } from '../types/chess';
import { ChessPiece } from './ChessPiece';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

interface BoardProps {
  chess: Chess;
  fen: string;
  playerColor: Color;
  flipped: boolean;
  disabled: boolean;
  lastMove: LastMoveSquares | null;
  checkSquare: Square | null;
  onAttemptMove: (from: Square, to: Square) => void;
}

export const Board: React.FC<BoardProps> = ({
  chess,
  fen,
  playerColor,
  flipped,
  disabled,
  lastMove,
  checkSquare,
  onAttemptMove,
}) => {
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [draggedFrom, setDraggedFrom] = useState<Square | null>(null);
  const [dragOverSquare, setDragOverSquare] = useState<Square | null>(null);

  useEffect(() => {
    setSelectedSquare(null);
    setDraggedFrom(null);
    setDragOverSquare(null);
  }, [fen]);

  // Recompute board matrix whenever fen changes
  const boardGrid = useMemo(() => {
    void fen;
    return chess.board();
  }, [chess, fen]);

  const activeSquare = draggedFrom ?? selectedSquare;

  // Legal target squares for the currently selected or dragged piece
  const legalMovesMap = useMemo(() => {
    void fen;
    const map = new Map<Square, Move>();
    if (!activeSquare || disabled) return map;
    const moves = chess.moves({ square: activeSquare, verbose: true });
    for (const move of moves) {
      map.set(move.to, move);
    }
    return map;
  }, [chess, fen, activeSquare, disabled]);

  const displayFiles = flipped ? [...FILES].reverse() : [...FILES];
  const displayRanks = flipped ? [...RANKS].reverse() : [...RANKS];

  const canInteractWithSquare = (square: Square): boolean => {
    if (disabled) return false;
    const piece = chess.get(square);
    return Boolean(piece && piece.color === playerColor && chess.turn() === playerColor);
  };

  const handleSquareClick = (square: Square) => {
    if (disabled) {
      setSelectedSquare(null);
      return;
    }

    // If a piece is already selected and clicked square is a legal target -> move!
    if (selectedSquare && legalMovesMap.has(square)) {
      const from = selectedSquare;
      setSelectedSquare(null);
      onAttemptMove(from, square);
      return;
    }

    // Clicking the same square deselects it
    if (selectedSquare === square) {
      setSelectedSquare(null);
      return;
    }

    // Clicking one of the player's own pieces selects it
    if (canInteractWithSquare(square)) {
      setSelectedSquare(square);
      return;
    }

    setSelectedSquare(null);
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, square: Square) => {
    if (!canInteractWithSquare(square)) {
      e.preventDefault();
      return;
    }
    setDraggedFrom(square);
    setSelectedSquare(square);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', square);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, square: Square) => {
    if (!draggedFrom) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = legalMovesMap.has(square) ? 'move' : 'none';
    if (dragOverSquare !== square) {
      setDragOverSquare(square);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetSquare: Square) => {
    e.preventDefault();
    const fromSquare = (e.dataTransfer.getData('text/plain') as Square) || draggedFrom;
    setDraggedFrom(null);
    setDragOverSquare(null);

    if (!fromSquare || disabled) {
      setSelectedSquare(null);
      return;
    }

    if (fromSquare === targetSquare) {
      return;
    }

    const moves = chess.moves({ square: fromSquare, verbose: true });
    const isValid = moves.some((m) => m.to === targetSquare);
    if (isValid) {
      setSelectedSquare(null);
      onAttemptMove(fromSquare, targetSquare);
    }
  };

  const handleDragEnd = () => {
    setDraggedFrom(null);
    setDragOverSquare(null);
  };

  return (
    <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-xl border-2 border-emerald-200/80 dark:border-slate-700 select-none">
      <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
        {displayRanks.map((rank, rowVisualIdx) =>
          displayFiles.map((file, colVisualIdx) => {
            const square = `${file}${rank}` as Square;
            const fileIdx = FILES.indexOf(file);
            const rankIdx = RANKS.indexOf(rank);
            const isLight = (fileIdx + rankIdx) % 2 === 0;
            const piece = boardGrid[rankIdx][fileIdx];

            const isSelected = selectedSquare === square;
            const isLastMove = lastMove?.from === square || lastMove?.to === square;
            const isCheck = checkSquare === square;
            const legalMove = legalMovesMap.get(square);
            const isLegalTarget = Boolean(legalMove);
            const isCaptureTarget = Boolean(
              legalMove && (legalMove.isCapture() || legalMove.isEnPassant() || piece)
            );
            const isDragHover = dragOverSquare === square && isLegalTarget;
            const isDraggable = canInteractWithSquare(square);

            // Base square colors (Light mode: ivory-white & soft mint green; Dark mode: cool light-slate & forest green)
            let squareBg = isLight
              ? 'bg-[#FAFCF8] dark:bg-[#CBD5E1]'
              : 'bg-[#7FC897] dark:bg-[#2C5E46]';

            if (isSelected) {
              squareBg = 'bg-[#BBF7D0] dark:bg-[#22C55E]/70';
            } else if (isLastMove) {
              squareBg = isLight
                ? 'bg-[#DCFCE7] dark:bg-[#A7F3D0]/80'
                : 'bg-[#56B87A] dark:bg-[#1E7A50]';
            }

            const showRankCoord = colVisualIdx === 0;
            const showFileCoord = rowVisualIdx === 7;
            const coordColor = isLight
              ? 'text-emerald-800/70 dark:text-slate-700/80'
              : 'text-white/85 dark:text-emerald-100/75';

            return (
              <div
                key={square}
                onClick={() => handleSquareClick(square)}
                onDragOver={(e) => handleDragOver(e, square)}
                onDrop={(e) => handleDrop(e, square)}
                className={`relative flex items-center justify-center transition-colors duration-75 ${squareBg} ${
                  isDraggable || isLegalTarget ? 'cursor-pointer' : 'cursor-default'
                } ${isDragHover ? 'ring-3 ring-inset ring-emerald-500 dark:ring-emerald-300' : ''}`}
                data-square={square}
              >
                {/* Check Indicator */}
                {isCheck && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(239,68,68,0.78) 0%, rgba(239,68,68,0.35) 55%, rgba(239,68,68,0) 78%)',
                    }}
                  />
                )}

                {/* Legal Move Hint (Empty Square) */}
                {isLegalTarget && !isCaptureTarget && (
                  <div className="w-[30%] h-[30%] rounded-full bg-emerald-600/45 dark:bg-emerald-300/65 pointer-events-none z-10 shadow-xs" />
                )}

                {/* Legal Move Hint (Capture Square) */}
                {isLegalTarget && isCaptureTarget && (
                  <div className="absolute inset-[6%] rounded-full border-[3.5px] sm:border-4 border-emerald-600/65 dark:border-emerald-300/80 pointer-events-none z-10" />
                )}

                {/* Chess Piece */}
                {piece && (
                  <div
                    draggable={isDraggable}
                    onDragStart={(e) => handleDragStart(e, square)}
                    onDragEnd={handleDragEnd}
                    className={`w-[84%] h-[84%] z-20 flex items-center justify-center transition-transform duration-100 ${
                      isDraggable ? 'hover:scale-105 active:scale-95 cursor-grab active:cursor-grabbing' : ''
                    } ${draggedFrom === square ? 'opacity-45' : 'opacity-100'}`}
                  >
                    <ChessPiece type={piece.type} color={piece.color} />
                  </div>
                )}

                {/* Rank Coordinate (left edge) */}
                {showRankCoord && (
                  <span
                    className={`absolute top-0.5 left-1 text-[10px] sm:text-[11px] font-bold leading-none pointer-events-none z-10 ${coordColor}`}
                  >
                    {rank}
                  </span>
                )}

                {/* File Coordinate (bottom edge) */}
                {showFileCoord && (
                  <span
                    className={`absolute bottom-0.5 right-1 text-[10px] sm:text-[11px] font-bold leading-none pointer-events-none z-10 ${coordColor}`}
                  >
                    {file}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
