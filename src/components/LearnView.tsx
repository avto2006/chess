import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type PieceSymbol, type Square } from 'chess.js';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { findKingSquare, getMoveSoundType } from '../chessEngine/boardHelpers';
import { soundManager } from '../chessEngine/sounds';
import { COLOR_NAMES_KA } from '../chessEngine/terminology';
import type { LastMoveSquares, LessonDefinition, PendingPromotion } from '../types/chess';
import { Board } from './Board';
import { PromotionModal } from './PromotionModal';

export const LearnView: React.FC = () => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const lesson = LESSONS[selectedIndex];

  const [currentFen, setCurrentFen] = useState<string>(lesson.initialFen);
  const [moveIndex, setMoveIndex] = useState<number>(0);
  const [status, setStatus] = useState<'playing' | 'solved'>('playing');
  const [lastMove, setLastMove] = useState<LastMoveSquares | null>(null);
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => new Set());
  const [isReplying, setIsReplying] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(
    null
  );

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

  const resetLesson = useCallback(
    (target: LessonDefinition) => {
      clearAllTimeouts();
      setCurrentFen(target.initialFen);
      setMoveIndex(0);
      setStatus('playing');
      setLastMove(null);
      setIsReplying(false);
      setShowHint(false);
      setPendingPromotion(null);
      setFeedback(null);
    },
    [clearAllTimeouts]
  );

  const handleSelectLesson = (index: number) => {
    const target = LESSONS[index];
    setSelectedIndex(index);
    resetLesson(target);
  };

  const chessInstance = useMemo(() => new Chess(currentFen), [currentFen]);
  const checkSquare = useMemo(() => {
    if (!chessInstance.isCheck()) return null;
    return findKingSquare(chessInstance, chessInstance.turn());
  }, [chessInstance]);

  const markSolved = (lessonId: string, msg: string) => {
    setStatus('solved');
    setCompletedIds((prev) => {
      const next = new Set(prev);
      next.add(lessonId);
      return next;
    });
    setFeedback({ type: 'success', text: msg });
    soundManager.play('gameOver');
  };

  const executeLessonMove = (from: Square, to: Square, promotion?: PieceSymbol) => {
    if (status !== 'playing' || isReplying) return;

    const chess = new Chess(currentFen);
    if (chess.turn() !== lesson.playerColor) return;

    let move;
    try {
      move = chess.move({ from, to, promotion });
    } catch {
      return;
    }

    setPendingPromotion(null);

    if (lesson.validationMode === 'safe_escape_f4') {
      // Lesson 3: Rook on f4 must move to a square NOT attacked by Black
      const movedRookSafely = move.from === 'f4' && !chess.isAttacked(move.to, 'b');

      if (!movedRookSafely) {
        soundManager.play('move');
        setFeedback({
          type: 'error',
          text: 'სცადე სხვა სვლა — ამ სვლის შემდეგ ეტლი კვლავ საფრთხეშია ან ფიგურას კარგავ.',
        });
        return;
      }

      setCurrentFen(chess.fen());
      setLastMove({ from: move.from, to: move.to });
      soundManager.play(getMoveSoundType(chess, move));
      markSolved(lesson.id, lesson.successMessage);
      return;
    }

    // Sequence mode (Lessons 1 & 2)
    const expectedSan = lesson.solutionMoves[moveIndex];
    const isFinalStep = moveIndex === lesson.solutionMoves.length - 1;
    const isCorrect = move.san === expectedSan || (isFinalStep && chess.isCheckmate());

    if (!isCorrect) {
      soundManager.play('move');
      setFeedback({
        type: 'error',
        text: `სცადე სხვა სვლა — „${move.san}“ ამ დავალების მიზანს არ ასრულებს.`,
      });
      return;
    }

    const nextIndex = moveIndex + 1;
    const updatedFen = chess.fen();
    setCurrentFen(updatedFen);
    setLastMove({ from: move.from, to: move.to });
    soundManager.play(getMoveSoundType(chess, move));

    if (nextIndex >= lesson.solutionMoves.length) {
      markSolved(lesson.id, lesson.successMessage);
      return;
    }

    // Opponent auto-reply (Lesson 2 move 1 -> Rxe8)
    setMoveIndex(nextIndex);
    setFeedback({
      type: 'info',
      text: 'სწორია! ახლა დაასრულე შამათი მეორე სვლით!',
    });
    setIsReplying(true);

    const token = runTokenRef.current;
    const oppSan = lesson.solutionMoves[nextIndex];
    const timerId = window.setTimeout(() => {
      if (runTokenRef.current !== token) return;
      const replyEngine = new Chess(updatedFen);
      try {
        const oppMove = replyEngine.move(oppSan);
        setCurrentFen(replyEngine.fen());
        setLastMove({ from: oppMove.from, to: oppMove.to });
        setMoveIndex(nextIndex + 1);
        soundManager.play(getMoveSoundType(replyEngine, oppMove));
      } finally {
        setIsReplying(false);
      }
    }, 360);
    timeoutsRef.current.push(timerId);
  };

  const handleAttemptMove = (from: Square, to: Square) => {
    if (status !== 'playing' || isReplying) return;
    if (chessInstance.turn() !== lesson.playerColor) return;

    const matchingMoves = chessInstance
      .moves({ square: from, verbose: true })
      .filter((m) => m.to === to);

    if (matchingMoves.length === 0) return;

    if (matchingMoves.some((m) => m.isPromotion())) {
      setPendingPromotion({ from, to, color: lesson.playerColor });
      return;
    }

    executeLessonMove(from, to);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-4">
      {/* Top Lesson Selector Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-emerald-100 dark:border-slate-800 bg-emerald-50/60 dark:bg-slate-800/70 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white dark:text-slate-950 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
              ჭადრაკის სწავლება
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              3 საბაზისო გაკვეთილი და პრაქტიკული დავალებები დაფაზე
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {LESSONS.map((item, idx) => {
            const active = idx === selectedIndex;
            const isDone = completedIds.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectLesson(idx)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? 'border-emerald-500 bg-emerald-500 text-white dark:text-slate-950 shadow-xs'
                    : isDone
                      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-100/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-300'
                }`}
              >
                <span>გაკვეთილი {item.number}</span>
                {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_420px] gap-4 items-center lg:items-stretch justify-center">
        {/* Left: Interactive Practice Board */}
        <div className="w-full max-w-[min(94vw,540px)] lg:max-w-[min(62vh,540px)] xl:max-w-[min(65vh,560px)] mx-auto flex flex-col gap-2.5">
          <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/80 px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
              {lesson.taskTitle}
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
              {COLOR_NAMES_KA[lesson.playerColor]}ს სვლაა
            </span>
          </div>

          <Board
            chess={chessInstance}
            fen={currentFen}
            playerColor={lesson.playerColor}
            flipped={lesson.playerColor === 'b'}
            disabled={status === 'solved' || isReplying}
            lastMove={lastMove}
            checkSquare={checkSquare}
            onAttemptMove={handleAttemptMove}
          />
        </div>

        {/* Right: Theory + Task + Feedback */}
        <aside className="w-full max-w-[min(94vw,540px)] lg:max-w-none mx-auto rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/85 p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3.5">
            <div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
                <Sparkles className="w-3 h-3" />
                <span>გაკვეთილი {lesson.number} / {LESSONS.length}</span>
              </span>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-2">
                {lesson.title}
              </h2>
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mt-0.5">
                {lesson.subtitle}
              </p>
            </div>

            {/* Theory Points */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 p-3.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                თეორიული მასალა
              </h3>
              <ul className="flex flex-col gap-2">
                {lesson.theoryPoints.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Practical Task Instruction */}
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/80 dark:bg-emerald-950/30 p-3.5">
              <div className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                დავალება დაფაზე
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
                {lesson.taskInstruction}
              </p>
            </div>

            {/* Instant Feedback */}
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
                  <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Hint Box */}
            {showHint && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200 leading-relaxed animate-bubble-pop">
                <strong>მინიშნება:</strong> {lesson.hintText}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-col gap-2">
            {status === 'solved' && (
              <button
                type="button"
                onClick={() => handleSelectLesson((selectedIndex + 1) % LESSONS.length)}
                className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white dark:text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
              >
                <span>
                  {selectedIndex < LESSONS.length - 1
                    ? 'შემდეგი გაკვეთილი'
                    : 'პირველ გაკვეთილზე დაბრუნება'}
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
                onClick={() => resetLesson(lesson)}
                className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>დავალების თავიდან დაწყება</span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {pendingPromotion && (
        <PromotionModal
          color={pendingPromotion.color}
          onSelect={(piece) =>
            executeLessonMove(pendingPromotion.from, pendingPromotion.to, piece)
          }
          onCancel={() => setPendingPromotion(null)}
        />
      )}
    </div>
  );
};
