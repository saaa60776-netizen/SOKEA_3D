import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { GameHeader, ModeToggle, PrimaryButton, ScoreCard, StatusBar, type Mode } from "../components/ui";

const ROWS = 6;
const COLS = 7;
type P = 1 | 2;
type Board = (0 | P)[][];

const empty = (): Board => Array.from({ length: ROWS }, () => Array(COLS).fill(0));

function dropRow(b: Board, c: number): number {
  for (let r = ROWS - 1; r >= 0; r--) if (b[r][c] === 0) return r;
  return -1;
}

function findWin(b: Board): [number, number][] | null {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const p = b[r][c];
      if (!p) continue;
      for (const [dr, dc] of dirs) {
        const cells: [number, number][] = [];
        for (let k = 0; k < 4; k++) {
          const rr = r + dr * k, cc = c + dc * k;
          if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS || b[rr][cc] !== p) break;
          cells.push([rr, cc]);
        }
        if (cells.length === 4) return cells;
      }
    }
  return null;
}

function withMove(b: Board, c: number, p: P): Board {
  const r = dropRow(b, c);
  const nb = b.map((row) => [...row]) as Board;
  nb[r][c] = p;
  return nb;
}

function aiMove(b: Board): number {
  const valid = Array.from({ length: COLS }, (_, i) => i).filter((c) => dropRow(b, c) >= 0);
  // win now
  for (const c of valid) if (findWin(withMove(b, c, 2))) return c;
  // block
  for (const c of valid) if (findWin(withMove(b, c, 1))) return c;
  // avoid handing the opponent a win
  const safe = valid.filter((c) => {
    const nb = withMove(b, c, 2);
    return dropRow(nb, c) < 0 || !findWin(withMove(nb, c, 1));
  });
  const pool = safe.length ? safe : valid;
  const weight = (c: number) => 4 - Math.abs(3 - c) + Math.random() * 1.5;
  return pool.sort((a, z) => weight(z) - weight(a))[0];
}

export default function ConnectFour({ onBack }: { onBack: () => void }) {
  const [board, setBoard] = useState<Board>(empty());
  const [turn, setTurn] = useState<P>(1);
  const [mode, setMode] = useState<Mode>("cpu");
  const [scores, setScores] = useState({ 1: 0, 2: 0 });
  const [hover, setHover] = useState<number | null>(null);

  const win = findWin(board);
  const full = board[0].every(Boolean);
  const over = !!win || full;
  const cpuTurn = mode === "cpu" && turn === 2;

  const play = (c: number) => {
    if (over || dropRow(board, c) < 0) return;
    const nb = withMove(board, c, turn);
    setBoard(nb);
    const w = findWin(nb);
    if (w) setScores((s) => ({ ...s, [turn]: s[turn] + 1 }));
    setTurn(turn === 1 ? 2 : 1);
  };

  useEffect(() => {
    if (cpuTurn && !over) {
      const t = setTimeout(() => play(aiMove(board)), 500);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cpuTurn, over, board]);

  const reset = () => {
    setBoard(empty());
    setTurn(1);
  };
  const changeMode = (m: Mode) => {
    setMode(m);
    setScores({ 1: 0, 2: 0 });
    reset();
  };

  const isWin = (r: number, c: number) => win?.some(([a, b]) => a === r && b === c);
  const winner = win ? board[win[0][0]][win[0][1]] : 0;

  return (
    <div className="mx-auto max-w-2xl">
      <GameHeader title="Connect Four" onBack={onBack}>
        <ModeToggle mode={mode} onChange={changeMode} />
      </GameHeader>

      <div className="flex flex-wrap justify-center gap-3">
        <ScoreCard label={mode === "cpu" ? "You" : "Player 1"} score={scores[1]} color="bg-red-500" active={!over && turn === 1} />
        <ScoreCard label={mode === "cpu" ? "Computer" : "Player 2"} score={scores[2]} color="bg-yellow-300" active={!over && turn === 2} />
      </div>

      <StatusBar>
        {win
          ? mode === "cpu"
            ? winner === 1 ? "🎉 You win!" : "🤖 Computer wins!"
            : `🎉 Player ${winner} wins!`
          : full
          ? "It's a draw!"
          : cpuTurn
          ? "Computer is thinking…"
          : `${mode === "cpu" ? "Your" : `Player ${turn}'s`} turn — pick a column`}
      </StatusBar>

      <div className="mx-auto w-full max-w-lg rounded-3xl bg-blue-700 p-3 shadow-2xl ring-4 ring-blue-900">
        <div className="grid grid-cols-7 gap-2" onMouseLeave={() => setHover(null)}>
          {Array.from({ length: COLS }, (_, c) => (
            <div
              key={c}
              onMouseEnter={() => setHover(c)}
              onClick={() => (!cpuTurn ? play(c) : undefined)}
              className={cn("flex cursor-pointer flex-col gap-2 rounded-xl p-0.5 transition", hover === c && !over && "bg-white/15")}
            >
              {board.map((row, r) => {
                const v = row[c];
                return (
                  <div
                    key={r}
                    className={cn(
                      "aspect-square rounded-full shadow-inner transition-colors duration-300",
                      v === 0 && "bg-blue-950/80",
                      v === 1 && "bg-red-500 ring-4 ring-red-700/60",
                      v === 2 && "bg-yellow-300 ring-4 ring-yellow-500/60",
                      isWin(r, c) && "animate-pulse !ring-white"
                    )}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <PrimaryButton onClick={reset}>{over ? "Play again" : "Restart round"}</PrimaryButton>
      </div>
    </div>
  );
}
