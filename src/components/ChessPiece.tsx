import React from 'react';
import type { Color, PieceSymbol } from 'chess.js';

interface ChessPieceProps {
  type: PieceSymbol;
  color: Color;
  className?: string;
}

/**
 * Clean Staunton-inspired vector SVG chess pieces.
 * White pieces use warm ivory (#FFFFFF / #F8FAFC) with crisp dark slate strokes (#1E293B).
 * Black pieces use deep charcoal (#1E293B / #0F172A) with crisp inner detail lines (#E2E8F0)
 * so pieces remain 100% legible on both light and dark board themes.
 */
export const ChessPiece: React.FC<ChessPieceProps> = ({ type, color, className = 'w-full h-full' }) => {
  const isWhite = color === 'w';
  const fill = isWhite ? '#FFFFFF' : '#1E293B';
  const stroke = isWhite ? '#1E293B' : '#0F172A';
  const innerStroke = isWhite ? '#1E293B' : '#E2E8F0';
  const baseFill = isWhite ? '#F1F5F9' : '#0F172A';

  return (
    <svg
      viewBox="0 0 45 45"
      className={`select-none drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.28)] ${className}`}
      aria-hidden="true"
    >
      {type === 'p' && (
        <g strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M 22.5,9 C 19.5,9 17.5,11.2 17.5,14 C 17.5,15.5 18.2,16.8 19.3,17.7 C 16.5,19.1 14.8,21.7 14.8,24.8 C 14.8,26.8 15.6,28.5 16.8,29.8 L 13.5,36.5 L 31.5,36.5 L 28.2,29.8 C 29.4,28.5 30.2,26.8 30.2,24.8 C 30.2,21.7 28.5,19.1 25.7,17.7 C 26.8,16.8 27.5,15.5 27.5,14 C 27.5,11.2 25.5,9 22.5,9 z"
            fill={fill}
            stroke={stroke}
          />
          <rect x="11.5" y="36.5" width="22" height="3.2" rx="1.2" fill={baseFill} stroke={stroke} />
          {!isWhite && <path d="M 16.5,34.5 L 28.5,34.5" stroke={innerStroke} strokeWidth="1.2" />}
        </g>
      )}

      {type === 'r' && (
        <g strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M 11,14 L 11,9 L 15,9 L 15,12 L 20,12 L 20,9 L 25,9 L 25,12 L 30,12 L 30,9 L 34,9 L 34,14 L 31,17 L 31,29.5 L 34,32.5 L 34,36.5 L 11,36.5 L 11,32.5 L 14,29.5 L 14,17 Z"
            fill={fill}
            stroke={stroke}
          />
          <rect x="9.5" y="36.5" width="26" height="3.2" rx="1.2" fill={baseFill} stroke={stroke} />
          <path d="M 14,17 L 31,17" stroke={innerStroke} strokeWidth="1.2" />
          <path d="M 14,29.5 L 31,29.5" stroke={innerStroke} strokeWidth="1.2" />
          <path d="M 12.5,32.5 L 32.5,32.5" stroke={innerStroke} strokeWidth="1.2" />
        </g>
      )}

      {type === 'n' && (
        <g strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M 22,10 C 32.5,11 38.5,18 38,36.5 L 15,36.5 C 15,27.5 25,30 23,20"
            fill={fill}
            stroke={stroke}
          />
          <path
            d="M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10"
            fill={fill}
            stroke={stroke}
          />
          <circle cx="15" cy="15.5" r="1.1" fill={innerStroke} stroke="none" />
          <path d="M 11.5,25.5 C 11.9,25.5 12.2,25.2 12.2,24.8" stroke={innerStroke} strokeWidth="1.2" fill="none" />
          <path d="M 24.5,10.5 C 29,12.5 34.5,18.5 34.5,34" stroke={innerStroke} strokeWidth="1.2" fill="none" />
          <rect x="11.5" y="36.5" width="28" height="3.2" rx="1.2" fill={baseFill} stroke={stroke} />
        </g>
      )}

      {type === 'b' && (
        <g strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M 9,36 C 12.39,35.03 19.11,36.43 22.5,34 C 25.89,36.43 32.61,35.03 36,36 C 36,36 37.65,36.54 39,38 C 38.32,38.97 37.35,38.99 36,38.5 C 32.61,37.53 25.89,38.96 22.5,37.5 C 19.11,38.96 12.39,37.53 9,38.5 C 7.646,38.99 6.677,38.97 6,38 C 7.354,36.06 9,36 9,36 z"
            fill={baseFill}
            stroke={stroke}
          />
          <path
            d="M 15,32 C 17.5,34.5 27.5,34.5 30,32 C 30.5,30.5 30,30 30,30 C 30,27.5 27.5,26 27.5,26 C 33,24.5 33.5,14.5 22.5,10.5 C 11.5,14.5 12,24.5 17.5,26 C 17.5,26 15,27.5 15,30 C 15,30 14.5,30.5 15,32 z"
            fill={fill}
            stroke={stroke}
          />
          <circle cx="22.5" cy="8" r="2.4" fill={fill} stroke={stroke} />
          <path d="M 17.5,26 L 27.5,26 M 15,30 L 30,30 M 22.5,15.5 L 22.5,20.5 M 20,18 L 25,18" stroke={innerStroke} strokeWidth="1.3" fill="none" />
        </g>
      )}

      {type === 'q' && (
        <g strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="12" r="2.3" fill={fill} stroke={stroke} />
          <circle cx="14" cy="9" r="2.3" fill={fill} stroke={stroke} />
          <circle cx="22.5" cy="8" r="2.3" fill={fill} stroke={stroke} />
          <circle cx="31" cy="9" r="2.3" fill={fill} stroke={stroke} />
          <circle cx="39" cy="12" r="2.3" fill={fill} stroke={stroke} />
          <path
            d="M 9,26 C 17.5,24.5 30,24.5 36,26 L 38.5,13.5 L 31,25 L 30.7,10.9 L 25.5,24.5 L 22.5,10 L 19.5,24.5 L 14.3,10.9 L 14,25 L 6.5,13.5 L 9,26 z"
            fill={fill}
            stroke={stroke}
          />
          <path
            d="M 9,26 C 9,28 10.5,28 11.5,30 C 12.5,31.5 12.5,31 12,33.5 C 10.5,34.5 10.5,36 10.5,36 C 9,37.5 11,38.5 11,38.5 C 17.5,39.5 27.5,39.5 34,38.5 C 34,38.5 35.5,37.5 34,36 C 34,36 34.5,34.5 33,33.5 C 32.5,31 32.5,31.5 33.5,30 C 34.5,28 36,28 36,26 C 27.5,24.5 17.5,24.5 9,26 z"
            fill={fill}
            stroke={stroke}
          />
          <path d="M 11.5,30 C 15,29 30,29 33.5,30" stroke={innerStroke} strokeWidth="1.2" fill="none" />
          <path d="M 12,33.5 C 18,32.5 27,32.5 33,33.5" stroke={innerStroke} strokeWidth="1.2" fill="none" />
        </g>
      )}

      {type === 'k' && (
        <g strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 22.5,11.63 L 22.5,6" stroke={stroke} strokeWidth="1.8" />
          <path d="M 20,8 L 25,8" stroke={stroke} strokeWidth="1.8" />
          <path
            d="M 22.5,25 C 22.5,25 27,17.5 25.5,14.5 C 25.5,14.5 24.5,12 22.5,12 C 20.5,12 19.5,14.5 19.5,14.5 C 18,17.5 22.5,25 22.5,25"
            fill={fill}
            stroke={stroke}
          />
          <path
            d="M 11.5,37 C 17,40.5 27,40.5 32.5,37 L 32.5,30 C 32.5,30 41.5,25.5 38.5,19.5 C 34.5,13 25,16 22.5,23.5 L 22.5,27 L 22.5,23.5 C 19,16 9.5,13 6.5,19.5 C 3.5,25.5 11.5,29.5 11.5,29.5 L 11.5,37 z"
            fill={fill}
            stroke={stroke}
          />
          <path d="M 11.5,30 C 17,27 27,27 32.5,30" stroke={innerStroke} strokeWidth="1.2" fill="none" />
          <path d="M 11.5,33.5 C 17,30.5 27,30.5 32.5,33.5" stroke={innerStroke} strokeWidth="1.2" fill="none" />
          <path d="M 11.5,37 C 17,34 27,34 32.5,37" stroke={innerStroke} strokeWidth="1.2" fill="none" />
        </g>
      )}
    </svg>
  );
};
