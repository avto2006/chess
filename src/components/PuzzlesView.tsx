import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type PieceSymbol, type Square } from 'chess.js';
import {
  ArrowRight,
  CheckCircle2,
  FlipVertical2,
  Lightbulb,
  Puzzle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { PUZZLES } from '../data/puzzles';
import { findKingSquare, getMoveSoundType } from '../chessEngine/boardHelpers';
import { soundManager } from '../chessEngine/sounds';
import { COLOR_NAMES_KA } from '../chessEngine/terminology';
import type {
  PendingPromotion,
  PuzzleDefinition,
  PuzzleState,
} from '../types/chess';
import { Board } from './Board';
import { PromotionModal } from './PromotionModal';

const MAX_ATTEMPTS = 4;

function createInitialPuzzleState(puzzle: PuzzleDefinition): PuzzleState {
  return {
    puzzleId: puzzle.id,
    initialFen: puzzle.initialFen,
    currentFen: puzzle.initialFen,
    moveIndex: 0,
    attemptsLeft: MAX_ATTEMPTS,
    status: 'playing',
    moveHistory: [],
    lastMove: null,
  };
}

export const PuzzlesView: React.FC = () => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const puzzle = PUZZLES[selectedIndex];

  const [state, setState] = useState<PuzzleState>(() => createInitialPuzzleState(PUZZLES[0]));
  const [solvedIds, setSolvedIds] = useState<Set<string>>(() => new Set());
  const [flipped, setFlipped] = useState<boolean>(PUZZLES[0].playerColor === 'b');
  const [isOpponentReplying, setIsOpponentReplying] = useState<boolean>(false);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'info' | 'error' | 'success'; text: string } | null>(
    null
  );
  const [showHint, setShowHint] = useState<boolean>(false);

  const timeoutsRef = useRef<number[]>([]);
  const runTokenRef = useRef<number>(0);

  const clearAllTimeouts = useCallback(() => {
    runTokenRef.current += 1;
    for (const id of timeoutsRef.current) {
      window.clearTimeout(id);
    }
    timeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimeouts();
    };
  }, [clearAllTimeouts]);

  const resetPuzzleCompletely = useCallback(
    (targetPuzzle: PuzzleDefinition) => {
      clearAllTimeouts();
      setIsOpponentReplying(false);
      setPendingPromotion(null);
      setFeedback(null);
      setShowHint(false);
      setFlipped(targetPuzzle.playerColor === 'b');
      setState(createInitialPuzzleState(targetPuzzle));
    },
    [clearAllTimeouts]
  );

  const handleSelectPuzzle = (index: number) => {
    const target = PUZZLES[index];
    setSelectedIndex(index);
    resetPuzzleCompletely(target);
  };

  const handleRetryFromZero = () => {
    resetPuzzleCompletely(puzzle);
  };

  const handleNextPuzzle = () => {
    const nextIdx = (selectedIndex + 1) % PUZZLES.length;
    handleSelectPuzzle(nextIdx);
  };

  // Current Chess instance derived cleanly from state.currentFen
  const chessInstance = useMemo(() => new Chess(state.currentFen), [state.currentFen]);
  const checkSquare = useMemo(() => {
    if (!chessInstance.isCheck()) return null;
    return findKingSquare(chessInstance, chessInstance.turn());
  }, [chessInstance]);

  const executePuzzleMove = (from: Square, to: Square, promotion?: PieceSymbol) => {
    if (state.status !== 'playing' || isOpponentReplying) return;

    const chess = new Chess(state.currentFen);
    if (chess.turn() !== puzzle.playerColor) return;

    let move;
    try {
      move = chess.move({ from, to, promotion });
    } catch {
      return;
    }

    const expectedSan = puzzle.solutionMoves[state.moveIndex];
    const isFinalStep = state.moveIndex === puzzle.solutionMoves.length - 1;
    const isCorrect = move.san === expectedSan || (isFinalStep && chess.isCheckmate());

    if (!isCorrect) {
      // Wrong move: cancel any pending timers, subtract 1 attempt, cleanly reset board to initialFen
      clearAllTimeouts();
      setIsOpponentReplying(false);
      setPendingPromotion(null);
      soundManager.play('move');

      const nextAttempts = Math.max(0, state.attemptsLeft - 1);
      if (nextAttempts === 0) {
        setState({
          ...createInitialPuzzleState(puzzle),
          attemptsLeft: 0,
          status: 'failed',
        });
        setFeedback({
          type: 'error',
          text: '4-ვე ცდა ამოიწურა. დააწექი „თავიდან სცადეთ“ ღილაკს.',
        });
      } else {
        setState({
          ...createInitialPuzzleState(puzzle),
          attemptsLeft: nextAttempts,
          status: 'playing',
        });
        setFeedback({
          type: 'error',
          text: `არასწორი სვლაა (${move.san}). დაფა დაბრუნდა საწყის პოზიციაზე — დაგრჩა ${nextAttempts} ცდა.`,
        });
      }
      return;
    }

    // Correct player move!
    const nextMoveIndex = state.moveIndex + 1;
    const updatedHistory = [...state.moveHistory, move.san];
    const updatedFen = chess.fen();
    const updatedLastMove = { from: move.from, to: move.to };

    setPendingPromotion(null);
    soundManager.play(getMoveSoundType(chess, move));

    if (nextMoveIndex >= puzzle.solutionMoves.length) {
      // Puzzle completely solved!
      setState((prev) => ({
        ...prev,
        currentFen: updatedFen,
        moveIndex: nextMoveIndex,
        status: 'solved',
        moveHistory: updatedHistory,
        lastMove: updatedLastMove,
      }));
      setSolvedIds((prev) => {
        const next = new Set(prev);
        next.add(puzzle.id);
        return next;
      });
      setFeedback({
        type: 'success',
        text: 'გილოცავთ! ფაზლი ამოხსნილია!',
      });
      soundManager.play('gameOver');
      return;
    }

    // Apply player move first, then schedule opponent's forced reply
    setState((prev) => ({
      ...prev,
      currentFen: updatedFen,
      moveIndex: nextMoveIndex,
      moveHistory: updatedHistory,
      lastMove: updatedLastMove,
    }));
    setFeedback({
      type: 'info',
      text: 'სწორი სვლაა! გააგრძელე კომბინაცია...',
    });
    setIsOpponentReplying(true);

    const tokenAtSchedule = runTokenRef.current;
    const expectedOppSan = puzzle.solutionMoves[nextMoveIndex];

    const timerId = window.setTimeout(() => {
      if (runTokenRef.current !== tokenAtSchedule) return;

      const replyEngine = new Chess(updatedFen);
      try {
        const oppMove = replyEngine.move(expectedOppSan);
        const postReplyFen = replyEngine.fen();
        soundManager.play(getMoveSoundType(replyEngine, oppMove));

        setState((prev) => {
          if (prev.puzzleId !== puzzle.id || prev.status !== 'playing') return prev;
          return {
            ...prev,
            currentFen: postReplyFen,
            moveIndex: nextMoveIndex + 1,
            moveHistory: [...updatedHistory, oppMove.san],
            lastMove: { from: oppMove.from, to: oppMove.to },
          };
        });
      } finally {
        setIsOpponentReplying(false);
      }
    }, 380);

    timeoutsRef.current.push(timerId);
  };

  const handleAttemptMove = (from: Square, to: Square) => {
    if (state.status !== 'playing' || isOpponentReplying) return;
    if (chessInstance.turn() !== puzzle.playerColor) return;

    const matchingMoves = chessInstance
      .moves({ square: from, verbose: true })
      .filter((m) => m.to === to);

    if (matchingMoves.length === 0) return;

    if (matchingMoves.some((m) => m.isPromotion())) {
      setPendingPromotion({ from, to, color: puzzle.playerColor });
      return;
    }

    executePuzzleMove(from, to);
  };

  const playerMovesCompleted = Math.ceil(state.moveIndex / 2);

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-4">
      {/* Top Puzzle Selector Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-emerald-100 dark:border-slate-800 bg-emerald-50/60 dark:bg-slate-800/70 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white dark:text-slate-950 flex items-center justify-center shrink-0">
            <Puzzle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
              საჭადრაკო ფაზლები
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              5 ამოცანა (3–4 სვლაში) • თითო ფაზლზე გაქვს 4 ცდა
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {PUZZLES.map((item, idx) => {
            const active = idx === selectedIndex;
            const isSolved = solvedIds.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPuzzle(idx)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? 'border-emerald-500 bg-emerald-500 text-white dark:text-slate-950 shadow-xs'
                    : isSolved
                      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-100/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-300'
                }`}
              >
                <span>ფაზლი #{item.number}</span>
                {isSolved && <CheckCircle2 className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_350px] xl:grid-cols-[minmax(0,1fr)_380px] gap-4 items-center lg:items-stretch justify-center">
        {/* Left: Puzzle Header + Board */}
        <div className="w-full max-w-[min(94vw,540px)] lg:max-w-[min(62vh,540px)] xl:max-w-[min(65vh,560px)] mx-auto flex flex-col gap-2.5">
          {/* Clear info bar directly above board: move count + side to move + attempts */}
          <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/80 px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span
                className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                  puzzle.playerColor === 'w'
                    ? 'bg-white border-slate-400'
                    : 'bg-slate-900 border-slate-500'
                }`}
              />
              <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                {puzzle.playerMovesCount}-სვლიანი ამოცანა • {COLOR_NAMES_KA[puzzle.playerColor]}ს სვლაა
              </span>
            </div>

            {/* 4 / 4 Attempts Indicator */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                ცდები: {state.attemptsLeft} / {MAX_ATTEMPTS}
              </span>
              <div className="flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: MAX_ATTEMPTS }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-2.5 h-2.5 rounded-full transition-colors ${
                      i < state.attemptsLeft
                        ? 'bg-emerald-500 dark:bg-emerald-400'
                        : 'bg-rose-300 dark:bg-rose-800/70'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Board */}
          <Board
            chess={chessInstance}
            fen={state.currentFen}
            playerColor={puzzle.playerColor}
            flipped={flipped}
            disabled={state.status !== 'playing' || isOpponentReplying}
            lastMove={state.lastMove}
            checkSquare={checkSquare}
            onAttemptMove={handleAttemptMove}
          />
        </div>

        {/* Right: Puzzle Details, Feedback, Controls */}
        <aside className="w-full max-w-[min(94vw,540px)] lg:max-w-none mx-auto rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/85 p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div>
              <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
                ფაზლი {puzzle.number} / {PUZZLES.length} • {puzzle.theme}
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mt-2">
                {puzzle.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {puzzle.description}
              </p>
            </div>

            {/* Progress Bar */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 p-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                <span>პროგრესი</span>
                <span>
                  {Math.min(playerMovesCompleted, puzzle.playerMovesCount)} / {puzzle.playerMovesCount}{' '}
                  სვლა
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{
                    width: `${
                      (Math.min(playerMovesCompleted, puzzle.playerMovesCount) /
                        puzzle.playerMovesCount) *
                      100
                    }%`,
                  }}
                />
              </div>
              {state.moveHistory.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {state.moveHistory.map((san, idx) => (
                    <span
                      key={`${san}-${idx}`}
                      className="px-2 py-0.5 rounded-md text-xs font-mono font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60"
                    >
                      {san}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Feedback Banner */}
            {feedback && (
              <div
                className={`rounded-xl p-3 border text-xs sm:text-sm font-bold flex items-start gap-2 animate-bubble-pop ${
                  feedback.type === 'success'
                    ? 'bg-emerald-100/90 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                    : feedback.type === 'error'
                      ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                      : 'bg-emerald-50 dark:bg-slate-900 border-emerald-200 dark:border-slate-700 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : feedback.type === 'error' ? (
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <Puzzle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Hint Box */}
            {showHint && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200 leading-relaxed animate-bubble-pop">
                <strong>მინიშნება:</strong> {puzzle.hint}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2">
            {state.status === 'solved' && (
              <button
                type="button"
                onClick={handleNextPuzzle}
                className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white dark:text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
              >
                <span>
                  {selectedIndex < PUZZLES.length - 1
                    ? 'შემდეგი ფაზლი'
                    : 'პირველ ფაზლზე დაბრუნება'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="py-2.5 px-3 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/25 hover:bg-amber-100 dark:hover:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Lightbulb className="w-4 h-4" />
                <span>მინიშნება</span>
              </button>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 hover:bg-emerald-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <FlipVertical2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>დაფის შეტრიალება</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleRetryFromZero}
              className="w-full py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>ფაზლის თავიდან დაწყება</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Promotion Modal (e.g. Puzzle 4 pawn promotion) */}
      {pendingPromotion && (
        <PromotionModal
          color={pendingPromotion.color}
          onSelect={(piece) =>
            executePuzzleMove(pendingPromotion.from, pendingPromotion.to, piece)
          }
          onCancel={() => setPendingPromotion(null)}
        />
      )}

      {/* Out of Attempts Modal ("თავიდან სცადეთ") */}
      {state.status === 'failed' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl border border-rose-200 dark:border-rose-900/70 bg-white dark:bg-slate-900 p-6 shadow-2xl text-center animate-bubble-pop">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-3">
              <XCircle className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              თავიდან სცადეთ
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              ამ ფაზლზე განკუთვნილი 4 ცდა ამოიწურა. დააჭირე ღილაკს, რომ თავიდან დაიწყო სრული 4 ცდით.
            </p>
            <button
              type="button"
              onClick={handleRetryFromZero}
              className="mt-5 w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white dark:text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>თავიდან სცადეთ</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
