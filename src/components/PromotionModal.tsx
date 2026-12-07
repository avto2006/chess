import React from 'react';
import type { Color, PieceSymbol } from 'chess.js';
import { PIECE_NAMES_KA, PROMOTION_PIECES } from '../chessEngine/terminology';
import { ChessPiece } from './ChessPiece';

interface PromotionModalProps {
  color: Color;
  onSelect: (piece: PieceSymbol) => void;
  onCancel: () => void;
}

export const PromotionModal: React.FC<PromotionModalProps> = ({
  color,
  onSelect,
  onCancel,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-emerald-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white text-center">
          პაიკის დაწინაურება
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 text-center mt-1 mb-4">
          აირჩიე ფიგურა, რომლითაც პაიკი შეიცვლება
        </p>

        <div className="grid grid-cols-2 gap-2.5">
          {PROMOTION_PIECES.map((piece) => (
            <button
              key={piece}
              type="button"
              onClick={() => onSelect(piece)}
              className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-emerald-50/40 dark:bg-slate-800 hover:border-emerald-500 dark:hover:border-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-700/80 transition-all cursor-pointer"
            >
              <ChessPiece type={piece} color={color} className="w-12 h-12" />
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {PIECE_NAMES_KA[piece]}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="mt-4 w-full py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          გაუქმება
        </button>
      </div>
    </div>
  );
};
