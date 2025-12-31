import { useEffect, useMemo, useState } from "react";
import { calculateWinner, computeStreak, emptyBoard, pickRandomMove } from "./game/game";
import Cell from "./components/Cell";
import Status from "./components/Status";
import StreakBadge from "./components/StreakBadge";

export default function App() {
  const [mode, setMode] = useState("pvp"); // "pvp" | "ai"
  const [startingPlayer, setStartingPlayer] = useState("X"); // 'X' | 'O'

  // Game identity: increments on reset so we can safely record “one result per game”
  const [gameId, setGameId] = useState(0);

  // History 
  const [historyBoards, setHistoryBoards] = useState([emptyBoard()]);
  const [step, setStep] = useState(0);
  const board = historyBoards[step];

  //  Source of truth for scores + streaks: completed game results
  // Each element is "X", "O", or "D" (draw)
  const [results, setResults] = useState([]);

  // Track whether the current game’s result has been recorded
  const [recordedGameId, setRecordedGameId] = useState(null);

  const currentPlayer = useMemo(() => {
    const even = step % 2 === 0;
    if (startingPlayer === "X") return even ? "X" : "O";
    return even ? "O" : "X";
  }, [step, startingPlayer]);

  const winner = useMemo(() => calculateWinner(board), [board]);
  const isDraw = useMemo(
    () => !winner && board.every((c) => c !== null),
    [winner, board]
  );
  const gameOver = winner !== null || isDraw;

  // Scores are derived from results 
  const scores = useMemo(() => {
    let X = 0,
      O = 0;
    for (const r of results) {
      if (r === "X") X++;
      if (r === "O") O++;
    }
    return { X, O };
  }, [results]);

  //  Streak derived from results
  const { streakPlayer, streakCount } = useMemo(
    () => computeStreak(results),
    [results]
  );

  const streakLabel = useMemo(() => {
    if (!streakPlayer || streakCount < 2) return null; 
    if (streakCount >= 5) return `🔥🔥 ${streakPlayer} IS UNSTOPPABLE (${streakCount})`;
    if (streakCount >= 3) return `🔥 ${streakPlayer} IS ON FIRE (${streakCount})`;
    return `✨ ${streakPlayer} is heating up (${streakCount})`;
  }, [streakPlayer, streakCount]);

  function commitBoard(nextBoard) {
    setHistoryBoards((prev) => {
      const trimmed = prev.slice(0, step + 1);
      return [...trimmed, nextBoard];
    });
    setStep((s) => s + 1);
  }

  function handleCellClick(index) {
    if (gameOver) return;
    if (board[index] !== null) return;

    // AI mode: only human clicks on their turn
    if (mode === "ai" && currentPlayer !== humanMark) return;


    const nextBoard = [...board];
    nextBoard[index] = currentPlayer;
    commitBoard(nextBoard);
  }

  // EFFECT: Record/unrecord game result based on gameOver status
  useEffect(() => {
    const finished = winner !== null || isDraw;
    const outcome = winner ? winner : isDraw ? "D" : null;

    // If game becomes finished and we haven't recorded this game's result yet → record it
    if (finished && recordedGameId !== gameId) {
      setResults((prev) => [...prev, outcome]);
      setRecordedGameId(gameId);
      return;
    }

    // If game is NOT finished but we previously recorded it for this gameId → remove it
    if (!finished && recordedGameId === gameId) {
      setResults((prev) => prev.slice(0, -1));
      setRecordedGameId(null);
    }

    // If still finished but outcome changed  → replace last
    if (finished && recordedGameId === gameId) {
      setResults((prev) => {
        const last = prev[prev.length - 1];
        if (last === outcome) return prev;
        return [...prev.slice(0, -1), outcome];
      });
    }
  }, [winner, isDraw, gameId, recordedGameId]);

  function resetGame() {
    setHistoryBoards([emptyBoard()]);
    setStep(0);
    setRecordedGameId(null);
    setGameId((g) => g + 1);
  }

  function undoLastMove() {
    if (step === 0) return;
    setStep((s) => s - 1);
  }

  function jumpTo(targetStep) {
    setStep(targetStep);
  }

  function randomizeFirstPlayer() {
    const p = Math.random() < 0.5 ? "X" : "O";
    setStartingPlayer(p);
    resetGame();
  }

  function toggleMode() {
    setMode((m) => (m === "pvp" ? "ai" : "pvp"));
    setStartingPlayer("X"); // keep AI simple: human starts
    resetGame();
  }

  // Simple AI (random move)
  useEffect(() => {
    const aiMark = "O";

    if (mode !== "ai") return;
    if (gameOver) return;
    if (currentPlayer !== aiMark) return;

    const move = pickRandomMove(board);
    if (move === null) return;

    const id = setTimeout(() => {
      const nextBoard = [...board];
      nextBoard[move] = aiMark;
      commitBoard(nextBoard);
    }, 200);

    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, currentPlayer, board, gameOver]);

  const humanMark = "X";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center p-6">
      <div className="w-full max-w-3xl rounded-3xl bg-white shadow-lg border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Parallax Tic-Tac-Toe
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Scores & streaks are consistent with undo/time-travel.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={toggleMode}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 active:scale-95"
            >
              {mode === "pvp" ? "Switch to Vs AI" : "Switch to 2 Players"}
            </button>

            <button
              type="button"
              onClick={undoLastMove}
              disabled={step === 0}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Undo
            </button>

            <button
              type="button"
              onClick={randomizeFirstPlayer}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 active:scale-95"
            >
              Random First Turn
            </button>

            <button
              type="button"
              onClick={resetGame}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 active:scale-95"
            >
              Reset Game
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-sm font-semibold text-slate-700">Score</h2>

            <div className="mt-3 flex items-center gap-4">
              <div className="rounded-xl bg-white border border-slate-200 px-3 py-2">
                <p className="text-xs text-slate-500">Player X</p>
                <p className="text-2xl font-bold text-blue-600">{scores.X}</p>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 px-3 py-2">
                <p className="text-xs text-slate-500">Player O</p>
                <p className="text-2xl font-bold text-rose-600">{scores.O}</p>
              </div>
            </div>

            {/*  Only ONE streak badge based on most recent winner */}
            <StreakBadge label={streakLabel} />

            <p className="mt-3 text-xs text-slate-500">
              Scores persist across resets (session only).
            </p>
          </div>

          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <Status
              currentPlayer={currentPlayer}
              winner={winner}
              isDraw={isDraw}
              mode={mode}
            />
            <div className="mt-2 text-xs text-slate-500">
              Starting player: <span className="font-medium">{startingPlayer}</span>
              {mode === "ai" && (
                <>
                  {" "}
                  • Human: <span className="font-medium">{humanMark}</span> • AI:{" "}
                  <span className="font-medium">O</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="grid grid-cols-3 gap-3 justify-items-center">
              {board.map((value, index) => (
                <Cell
                  key={index}
                  value={value}
                  onClick={() => handleCellClick(index)}
                  disabled={
                    gameOver ||
                    value !== null ||
                    (mode === "ai" && currentPlayer !== humanMark)
                  }
                />
              ))}
            </div>

            {gameOver && (
              <p className="mt-4 text-center text-sm text-slate-500">
                Game finished — Reset to play again.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="text-sm font-semibold text-slate-700">Move History</h2>
            <p className="text-xs text-slate-500 mt-1">
              Jumping/undo updates score + streak correctly.
            </p>

            <div className="mt-3 max-h-[320px] overflow-auto pr-1 space-y-2">
              {historyBoards.map((_, i) => {
                const isActive = i === step;
                const label = i === 0 ? "Start" : `Move ${i}`;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => jumpTo(i)}
                    className={[
                      "w-full text-left rounded-xl border px-3 py-2 text-sm",
                      "transition hover:bg-slate-50",
                      isActive
                        ? "border-slate-400 bg-slate-50 font-medium"
                        : "border-slate-200 bg-white",
                    ].join(" ")}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 text-xs text-slate-500">
              Current step: <span className="font-medium">{step}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
