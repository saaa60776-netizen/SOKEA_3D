import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { GameHeader, ModeToggle, PrimaryButton, ScoreCard, StatusBar, type Mode } from "../components/ui";

type Cell = "X" | "O" | null;
const BOARD_SIZE = 5;
const WIN_LENGTH = 4;
const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];
const LINE_SCORES = [0, 2, 16, 120, 10000];

const WIN_LINES = (() => {
  const lines: number[][] = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let column = 0; column < BOARD_SIZE; column++) {
      for (const [dr, dc] of DIRECTIONS) {
        const endRow = row + (WIN_LENGTH - 1) * dr;
        const endColumn = column + (WIN_LENGTH - 1) * dc;
        if (endRow >= BOARD_SIZE || endColumn < 0 || endColumn >= BOARD_SIZE) continue;
        lines.push(
          Array.from(
            { length: WIN_LENGTH },
            (_, step) => (row + step * dr) * BOARD_SIZE + column + step * dc
          )
        );
      }
    }
  }
  return lines;
})();

function getWinner(b: Cell[]): { w: Cell; line: number[] } | null {
  for (const line of WIN_LINES) {
    const winner = b[line[0]];
    if (winner && line.every((i) => b[i] === winner)) return { w: winner, line };
  }
  return null;
}

function winningMoves(b: Cell[], player: "X" | "O"): number[] {
  return b.flatMap((cell, i) => {
    if (cell) return [];
    const next = [...b];
    next[i] = player;
    return getWinner(next)?.w === player ? [i] : [];
  });
}

function evaluate(b: Cell[]): number {
  let score = 0;
  for (const line of WIN_LINES) {
    let xCount = 0;
    let oCount = 0;
    for (const i of line) {
      if (b[i] === "X") xCount++;
      if (b[i] === "O") oCount++;
    }

    if (xCount && oCount) continue;
    if (oCount) score += LINE_SCORES[oCount];
    if (xCount) score -= LINE_SCORES[xCount];
  }

  for (let i = 0; i < b.length; i++) {
    if (!b[i]) continue;
    const row = Math.floor(i / BOARD_SIZE);
    const column = i % BOARD_SIZE;
    const centerBonus = 2 - (Math.abs(row - 2) + Math.abs(column - 2)) * 0.25;
    score += b[i] === "O" ? centerBonus : -centerBonus;
  }
  return score;
}

function bestMove(b: Cell[]): number {
  const available = b.flatMap((cell, i) => (cell ? [] : [i]));
  const winningMove = winningMoves(b, "O")[0];
  if (winningMove !== undefined) return winningMove;

  // Block immediate wins when possible, then avoid moves that leave another win open.
  const safeMoves = available.filter((i) => {
    const next = [...b];
    next[i] = "O";
    return winningMoves(next, "X").length === 0;
  });
  const candidates = safeMoves.length ? safeMoves : available;
  let best = -Infinity;
  let moves: number[] = [];

  for (const i of candidates) {
    const next = [...b];
    next[i] = "O";
    const score = evaluate(next);
    if (score > best) {
      best = score;
      moves = [i];
    } else if (score === best) {
      moves.push(i);
    }
  }
  return moves[Math.floor(Math.random() * moves.length)];
}

export default function TicTacToe({ onBack }: { onBack: () => void }) {
  const [board, setBoard] = useState<Cell[]>(Array(BOARD_SIZE * BOARD_SIZE).fill(null));
  const [turn, setTurn] = useState<"X" | "O">("X");
  const [mode, setMode] = useState<Mode>("cpu");
  const [scores, setScores] = useState({ X: 0, O: 0, draw: 0 });

  const result = getWinner(board);
  const draw = !result && board.every(Boolean);
  const over = !!result || draw;

  const place = (i: number) => {
    if (board[i] || over) return;
    const nb = [...board];
    nb[i] = turn;
    setBoard(nb);
    setTurn(turn === "X" ? "O" : "X");
    const r = getWinner(nb);
    if (r) setScores((s) => ({ ...s, [r.w as string]: s[r.w as "X" | "O"] + 1 }));
    else if (nb.every(Boolean)) setScores((s) => ({ ...s, draw: s.draw + 1 }));
  };

  useEffect(() => {
    if (mode === "cpu" && turn === "O" && !over) {
      const t = setTimeout(() => place(bestMove(board)), 450);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, mode, board, over]);

  const reset = () => {
    setBoard(Array(BOARD_SIZE * BOARD_SIZE).fill(null));
    setTurn("X");
  };

  const changeMode = (m: Mode) => {
    setMode(m);
    setScores({ X: 0, O: 0, draw: 0 });
    reset();
  };

  return (
    <div className="mx-auto max-w-xl">
      <GameHeader title="Tic-Tac-Toe" onBack={onBack}>
        <ModeToggle mode={mode} onChange={changeMode} />
      </GameHeader>

      <div className="flex flex-wrap justify-center gap-3">
        <ScoreCard label={mode === "cpu" ? "You (X)" : "Player X"} score={scores.X} color="bg-sky-400" active={!over && turn === "X"} />
        <ScoreCard label="Draws" score={scores.draw} color="bg-stone-400" />
        <ScoreCard label={mode === "cpu" ? "Computer (O)" : "Player O"} score={scores.O} color="bg-rose-400" active={!over && turn === "O"} />
      </div>

      <StatusBar>
        {result
          ? mode === "cpu"
            ? result.w === "X" ? "🎉 You win!" : "🤖 Computer wins!"
            : `🎉 Player ${result.w} wins!`
          : draw
          ? "It's a draw!"
          : mode === "cpu" && turn === "O"
          ? "Computer is thinking…"
          : `${turn}'s turn · 4 in a row to win`}
      </StatusBar>

      <div
        aria-label="5 by 5 Tic-Tac-Toe board"
        className="mx-auto grid aspect-square w-full max-w-sm grid-cols-5 gap-2 rounded-3xl bg-amber-950/70 p-3 shadow-2xl ring-4 ring-amber-900"
      >
        {board.map((c, i) => {
          const win = result?.line.includes(i);
          return (
            <button
              key={i}
              onClick={() => mode === "2p" || turn === "X" ? place(i) : undefined}
              disabled={!!c || over || (mode === "cpu" && turn === "O")}
              aria-label={`Row ${Math.floor(i / BOARD_SIZE) + 1}, column ${(i % BOARD_SIZE) + 1}${c ? `, ${c}` : ""}`}
              className={cn(
                "flex items-center justify-center rounded-xl bg-amber-100 text-3xl font-black transition sm:text-4xl",
                !c && !over && "hover:bg-amber-200",
                win && "z-10 scale-105 bg-emerald-300",
                c === "X" ? "text-sky-600" : "text-rose-500"
              )}
            >
              {c}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex justify-center">
        <PrimaryButton onClick={reset}>{over ? "Play again" : "Restart round"}</PrimaryButton>
      </div>
    </div>
  );
}
