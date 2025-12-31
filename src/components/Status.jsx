
export default function Status({ currentPlayer, winner, isDraw, mode }) {
  let message = `Current turn: ${currentPlayer}`;
  if (winner) message = `🎉 Winner: ${winner}`;
  else if (isDraw) message = "🤝 It's a draw";

  return (
    <div className="flex items-start justify-between gap-3">
      <p className="text-slate-800 font-medium" aria-live="polite">
        {message}
      </p>
      <span className="text-xs text-slate-500 mt-1">
        Mode: {mode === "pvp" ? "2 Players" : "Vs AI"}
      </span>
    </div>
  );
}
