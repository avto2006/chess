import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import { ThemeProvider } from './theme/ThemeContext';
import { BOTS } from './bots/profiles';
import { chooseBotMove, getBotThinkDelayMs } from './bots/engine';
import { pickBotDialogueOnUserMove, pickBotGameEndQuote } from './bots/dialogue';
import {
  buildMoveHistoryEntries,
  computeCapturedAndAdvantage,
  evaluateGameOver,
  findKingSquare,
  getMoveSoundType,
} from './chessEngine/boardHelpers';
import { soundManager } from './chessEngine/sounds';
import { loadStats, recordGameResult, resetStats } from './chessEngine/stats';
import { getGameResultHeadline, TIME_CONTROLS } from './chessEngine/terminology';
import type {
  AppSection,
  BotId,
  ColorChoice,
  GameResult,
  GameStats,
  LastMoveSquares,
  PendingPromotion,
  TimeControlId,
} from './types/chess';
import { Header } from './components/Header';
import { BotSelector } from './components/BotSelector';
import { Board } from './components/Board';
import { PlayerBar } from './components/PlayerBar';
import { GameSidebar } from './components/GameSidebar';
import { PromotionModal } from './components/PromotionModal';
import { GameOverModal } from './components/GameOverModal';
import { PuzzlesView } from './components/PuzzlesView';
import { LearnView } from './components/LearnView';
import { Footer } from './components/Footer';

const SOUND_STORAGE_KEY = 'mochadake_sound';

function getInitialSound(): boolean {
  try {
    const saved = localStorage.getItem(SOUND_STORAGE_KEY);
    if (saved === 'false') return false;
  } catch {
    // Ignore storage errors
  }
  return true;
}

const ChessApp: React.FC = () => {
  // Navigation & Setup State
  const [activeSection, setActiveSection] = useState<AppSection>('play');
  const [view, setView] = useState<'setup' | 'game'>('setup');
  const [selectedBotId, setSelectedBotId] = useState<BotId>('nino');
  const [colorChoice, setColorChoice] = useState<ColorChoice>('w');
  const [timeControl, setTimeControl] = useState<TimeControlId>('5+0');

  // Global Preferences & Stats
  const [stats, setStats] = useState<GameStats>(() => loadStats());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const initial = getInitialSound();
    soundManager.setEnabled(initial);
    return initial;
  });

  // Active Game State
  const chessRef = useRef<Chess>(new Chess());
  const gameIdRef = useRef<number>(0);
  const [fen, setFen] = useState<string>(() => chessRef.current.fen());
  const [playerColor, setPlayerColor] = useState<Color>('w');
  const [flipped, setFlipped] = useState<boolean>(false);
  const [lastMove, setLastMove] = useState<LastMoveSquares | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);
  const [whiteTime, setWhiteTime] = useState<number | null>(300);
  const [blackTime, setBlackTime] = useState<number | null>(300);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);
  const [showGameOverModal, setShowGameOverModal] = useState<boolean>(false);
  const [botMessage, setBotMessage] = useState<string>(BOTS.nino.greeting);
  const [isBotThinking, setIsBotThinking] = useState<boolean>(false);

  const activeBot = BOTS[selectedBotId];
  const botColor: Color = playerColor === 'w' ? 'b' : 'w';

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundManager.setEnabled(next);
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleResetStats = () => {
    setStats(resetStats());
  };

  const finalizeGame = useCallback(
    (result: GameResult, activePlayerColor: Color, botId: BotId) => {
      setGameResult(result);
      setIsBotThinking(false);
      setPendingPromotion(null);
      setShowGameOverModal(true);
      soundManager.play('gameOver');

      const bot = BOTS[botId];
      const quote = pickBotGameEndQuote(bot, result, activePlayerColor);
      setBotMessage(quote);

      const { outcome } = getGameResultHeadline(result, activePlayerColor, bot.name);
      setStats(recordGameResult(outcome));
    },
    []
  );

  const startNewGame = useCallback(
    (botIdOverride?: BotId, colorOverride?: ColorChoice, tcOverride?: TimeControlId) => {
      const chosenBotId = botIdOverride ?? selectedBotId;
      const chosenColorPref = colorOverride ?? colorChoice;
      const chosenTcId = tcOverride ?? timeControl;

      const resolvedColor: Color =
        chosenColorPref === 'random'
          ? Math.random() < 0.5
            ? 'w'
            : 'b'
          : chosenColorPref;

      const tcConfig = TIME_CONTROLS.find((t) => t.id === chosenTcId) ?? TIME_CONTROLS[1];

      gameIdRef.current += 1;
      chessRef.current = new Chess();

      setFen(chessRef.current.fen());
      setPlayerColor(resolvedColor);
      setFlipped(resolvedColor === 'b');
      setLastMove(null);
      setPendingPromotion(null);
      setWhiteTime(tcConfig.initialSeconds);
      setBlackTime(tcConfig.initialSeconds);
      setGameResult(null);
      setShowGameOverModal(false);
      setIsBotThinking(false);
      setBotMessage(BOTS[chosenBotId].greeting);
      setView('game');
    },
    [selectedBotId, colorChoice, timeControl]
  );

  // Bot turn scheduler
  useEffect(() => {
    if (activeSection !== 'play' || view !== 'game' || gameResult) return;

    const chess = chessRef.current;
    if (chess.turn() === playerColor) return;

    const currentGameId = gameIdRef.current;
    setIsBotThinking(true);

    const delay = getBotThinkDelayMs();
    const timer = window.setTimeout(() => {
      if (gameIdRef.current !== currentGameId) return;
      const engine = chessRef.current;
      if (engine.isGameOver() || engine.turn() === playerColor) {
        setIsBotThinking(false);
        return;
      }

      const botMoveNumber =
        engine.history({ verbose: true }).filter((m) => m.color !== playerColor).length + 1;

      const chosenMove = chooseBotMove(engine, botMoveNumber);
      if (!chosenMove) {
        setIsBotThinking(false);
        return;
      }

      const executed = engine.move(chosenMove);
      setFen(engine.fen());
      setLastMove({ from: executed.from, to: executed.to });
      setIsBotThinking(false);

      soundManager.play(getMoveSoundType(engine, executed));

      const over = evaluateGameOver(engine);
      if (over) {
        finalizeGame(over, playerColor, selectedBotId);
      }
    }, delay);

    return () => {
      window.clearTimeout(timer);
    };
  }, [activeSection, view, fen, gameResult, playerColor, selectedBotId, finalizeGame]);

  // Countdown clock
  useEffect(() => {
    if (activeSection !== 'play' || view !== 'game' || gameResult) return;
    if (whiteTime === null || blackTime === null) return;

    const interval = window.setInterval(() => {
      const turn = chessRef.current.turn();
      if (turn === 'w') {
        setWhiteTime((prev) => {
          if (prev === null) return null;
          if (prev <= 1) {
            finalizeGame({ winner: 'b', reason: 'timeout' }, playerColor, selectedBotId);
            return 0;
          }
          return prev - 1;
        });
      } else {
        setBlackTime((prev) => {
          if (prev === null) return null;
          if (prev <= 1) {
            finalizeGame({ winner: 'w', reason: 'timeout' }, playerColor, selectedBotId);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [activeSection, view, gameResult, whiteTime === null, blackTime === null, playerColor, selectedBotId, finalizeGame]);

  const executeUserMove = (from: Square, to: Square, promotion?: PieceSymbol) => {
    if (gameResult) return;
    const chess = chessRef.current;
    if (chess.turn() !== playerColor) return;

    try {
      const move = chess.move({ from, to, promotion });
      setFen(chess.fen());
      setLastMove({ from: move.from, to: move.to });
      setPendingPromotion(null);

      soundManager.play(getMoveSoundType(chess, move));

      const over = evaluateGameOver(chess);
      if (over) {
        finalizeGame(over, playerColor, selectedBotId);
        return;
      }

      // Trigger contextual Georgian bot dialogue (e.g., every 3 user moves or on big capture)
      const historyVerbose = chess.history({ verbose: true });
      const userMoveCount = historyVerbose.filter((m) => m.color === playerColor).length;
      const captured = computeCapturedAndAdvantage(chess);
      const userMatAdv =
        playerColor === 'w'
          ? captured.whiteAdvantage - captured.blackAdvantage
          : captured.blackAdvantage - captured.whiteAdvantage;

      const nextDialogue = pickBotDialogueOnUserMove({
        bot: activeBot,
        userMoveCount,
        lastUserMove: move,
        isBotInCheck: chess.isCheck(),
        materialBalanceForUser: userMatAdv,
      });

      if (nextDialogue) {
        setBotMessage(nextDialogue);
      }
    } catch {
      setPendingPromotion(null);
    }
  };

  const handleAttemptMove = (from: Square, to: Square) => {
    if (gameResult || isBotThinking) return;
    const chess = chessRef.current;
    if (chess.turn() !== playerColor) return;

    const matchingMoves = chess
      .moves({ square: from, verbose: true })
      .filter((m) => m.to === to);

    if (matchingMoves.length === 0) return;

    const needsPromotion = matchingMoves.some((m) => m.isPromotion());
    if (needsPromotion) {
      setPendingPromotion({ from, to, color: playerColor });
      return;
    }

    executeUserMove(from, to);
  };

  const handleResign = () => {
    if (gameResult) return;
    const winner: Color = playerColor === 'w' ? 'b' : 'w';
    finalizeGame({ winner, reason: 'resignation' }, playerColor, selectedBotId);
  };

  const handleReturnToMenu = () => {
    gameIdRef.current += 1;
    setIsBotThinking(false);
    setGameResult(null);
    setShowGameOverModal(false);
    setPendingPromotion(null);
    setView('setup');
  };

  // Derived board & sidebar data
  const derived = useMemo(() => {
    void fen;
    const chess = chessRef.current;
    const turn = chess.turn();
    const isCheck = chess.isCheck();
    const checkSquare = isCheck ? findKingSquare(chess, turn) : null;
    const sanHistory = chess.history();
    const moveEntries = buildMoveHistoryEntries(sanHistory);
    const captured = computeCapturedAndAdvantage(chess);
    return {
      turn,
      isCheck,
      checkSquare,
      moveEntries,
      totalPlies: sanHistory.length,
      captured,
    };
  }, [fen]);

  // Top & Bottom bar orientation matches board orientation
  const topColor: Color = flipped ? 'w' : 'b';
  const bottomColor: Color = flipped ? 'b' : 'w';

  const renderPlayerBarForColor = (barColor: Color) => {
    const isBarBot = barColor === botColor;
    const timeRemaining = barColor === 'w' ? whiteTime : blackTime;
    const capturedPieces =
      barColor === 'w' ? derived.captured.capturedByWhite : derived.captured.capturedByBlack;
    const materialAdvantage =
      barColor === 'w' ? derived.captured.whiteAdvantage : derived.captured.blackAdvantage;

    return (
      <PlayerBar
        isBot={isBarBot}
        bot={isBarBot ? activeBot : undefined}
        color={barColor}
        isTurn={!gameResult && derived.turn === barColor}
        timeRemaining={timeRemaining}
        capturedPieces={capturedPieces}
        materialAdvantage={materialAdvantage}
        botMessage={isBarBot ? botMessage : undefined}
        isBotThinking={isBarBot && isBotThinking}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        stats={stats}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onLogoClick={() => {
          setActiveSection('play');
          if (view === 'game') handleReturnToMenu();
        }}
      />

      <main className="flex-1 flex flex-col justify-center">
        {activeSection === 'puzzles' ? (
          <PuzzlesView />
        ) : activeSection === 'learn' ? (
          <LearnView />
        ) : view === 'setup' ? (
          <BotSelector
            selectedBotId={selectedBotId}
            onSelectBot={setSelectedBotId}
            colorChoice={colorChoice}
            onSelectColor={setColorChoice}
            timeControl={timeControl}
            onSelectTimeControl={setTimeControl}
            onStartGame={() => startNewGame()}
            stats={stats}
            onResetStats={handleResetStats}
          />
        ) : (
          <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-3 sm:py-4 flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_370px] gap-4 items-center lg:items-stretch justify-center">
            {/* Board Column */}
            <div className="w-full max-w-[min(94vw,540px)] lg:max-w-[min(62vh,540px)] xl:max-w-[min(66vh,570px)] mx-auto flex flex-col gap-2 justify-center">
              {renderPlayerBarForColor(topColor)}

              <Board
                chess={chessRef.current}
                fen={fen}
                playerColor={playerColor}
                flipped={flipped}
                disabled={Boolean(gameResult) || isBotThinking || derived.turn !== playerColor}
                lastMove={lastMove}
                checkSquare={derived.checkSquare}
                onAttemptMove={handleAttemptMove}
              />

              {renderPlayerBarForColor(bottomColor)}
            </div>

            {/* Sidebar Column */}
            <div className="w-full max-w-[min(94vw,540px)] lg:max-w-none mx-auto flex flex-col">
              <GameSidebar
                turn={derived.turn}
                playerColor={playerColor}
                isCheck={derived.isCheck}
                isBotThinking={isBotThinking}
                gameResult={gameResult}
                bot={activeBot}
                botMessage={botMessage}
                moveEntries={derived.moveEntries}
                onFlipBoard={() => setFlipped((f) => !f)}
                onResign={handleResign}
                onNewGame={() => startNewGame()}
              />
            </div>
          </div>
        )}
      </main>

      <Footer />

      {/* Promotion Modal */}
      {activeSection === 'play' && pendingPromotion && (
        <PromotionModal
          color={pendingPromotion.color}
          onSelect={(piece) =>
            executeUserMove(pendingPromotion.from, pendingPromotion.to, piece)
          }
          onCancel={() => setPendingPromotion(null)}
        />
      )}

      {/* Game Over Modal */}
      {activeSection === 'play' && gameResult && showGameOverModal && (
        <GameOverModal
          result={gameResult}
          playerColor={playerColor}
          bot={activeBot}
          botFinalQuote={botMessage}
          moveCount={derived.moveEntries.length}
          onRematch={() => startNewGame()}
          onMainMenu={handleReturnToMenu}
          onCloseViewBoard={() => setShowGameOverModal(false)}
        />
      )}
    </div>
  );
};

export function App() {
  return (
    <ThemeProvider>
      <ChessApp />
    </ThemeProvider>
  );
}

export default App;
