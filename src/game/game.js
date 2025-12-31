
export const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function calculateWinner(board) {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

export function emptyBoard() {
  return Array(9).fill(null);
}

export function pickRandomMove(board) {
  const empty = [];
  for (let i = 0; i < board.length; i++) if (board[i] === null) empty.push(i);
  if (empty.length === 0) return null;
  return empty[Math.floor(Math.random() * empty.length)];
}

/**
 * WIN STREAK COMPUTATION
 * results array contains: "X", "O", or "D"
 */
export function computeStreak(results) {
  if (results.length === 0) return { streakPlayer: null, streakCount: 0 };

  const last = results[results.length - 1];
  if (last === "D") return { streakPlayer: null, streakCount: 0 };

  let count = 1;
  for (let i = results.length - 2; i >= 0; i--) {
    if (results[i] === last) count++;
    else break;
  }
  return { streakPlayer: last, streakCount: count };
}
