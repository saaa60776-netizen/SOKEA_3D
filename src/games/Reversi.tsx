import { useEffect, useMemo, useState } from "react";
import { cn } from "../utils/cn";
import { GameHeader, ModeToggle, PrimaryButton, ScoreCard, StatusBar, type Mode } from "../components/ui";

const N = 8;
type P = 1 | 2; // 1 = black, 2 = white
type Board = (0 | P)[][];

const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

const initial = (): Board => {
  const b: Board = Array.from({ length: N }, () => Array(N).fill(0));
  b[3][3] = 2; b[4][4] = 2; b[3][4] = 1; b[4][3] = 1;
  return b;
};

function flips(b: Board, r: number, c: number, p: P): [number, number][] {
  if (b[r][c] !== 0) return [];
  const opp = p === 1 ? 2 : 1;
  const out: [number, number][] = [];
  for (const [dr, dc] of DIRS) {
    const line: [number, number][] = [];
    let rr = r + dr, cc = c + dc;
    while (rr >= 0 && rr < N && cc >= 0 && cc < N && b[rr][cc] === opp) {
      line.push([rr, cc]);
      rr += dr; cc += dc;
    }
    if (line.length && rr >= 0 && rr < N && cc >= 0 && cc < N && b[rr][cc] === p) out.push(...line);
  }
  return out;
}

function movesFor(b: Board, p: P) {
  const m: { r: number; c: number; f: [number, number][] }[] = [];
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      const f = flips(b, r, c, p);
      if (f.length) m.push({ r, c, f });
    }
  return m;
}

const WEIGHTS = [
  [100, -20, 10, 5, 5, 10, -20, 100],
  [-20, -50, -2, -2, -2, -2, -50, -20],
  [10, -2, 1, 1, 1, 1, -2, 10],
  [5, -2, 1, 0, 0, 1, -2, 5],
  [5, -2, 1, 0, 0, 1, -2, 5],
  [10, -2, 1, 1, 1, 1, -2, 10],
  [-20, -50, -2, -2, -2, -2, -50, -20],
  [100, -20, 10, 5, 5, 10, -20, 100],
];

export default function Reversi({ onBack }: { onBack: () => void }) {
  const [board, setBoard] = useState<Board>(initial());
  const [turn, setTurn] = useState<P>(1);
  const [mode, setMode] = useState<Mode>("cpu");
  const [over, setOver] = useState(false);
  const [note, setNote] = useState("");
  const [last, setLast] = useState<[number, number] | null>(null);
  const [wins, setWins] = useState({ 1: 0, 2: 0 });

  const moves = useMemo(() => movesFor(board, turn), [board, turn]);
  const count = (p: P) => board.flat().filter((v) => v === p).length;
  const black = count(1), white = count(2);
  const cpuTurn = mode === "cpu" && turn === 2 && !over;

  const play = (r: number, c: number) => {
    const f = flips(board, r, c, turn);
    if (!f.length || over) return;
    const nb = board.map((row) => [...row]) as Board;
    nb[r][c] = turn;
    f.forEach(([a, b]) => (nb[a][b] = turn));
    const opp: P = turn === 1 ? 2 : 1;
    setBoard(nb);
    setLast([r, c]);
    if (movesFor(nb, opp).length) {
      setTurn(opp);
      setNote("");
    } else if (movesFor(nb, turn).length) {
      setNote(`${opp === 1 ? "Black" : "White"} has no moves and passes.`);
    } else {
      const b = nb.flat().filter((v) => v === 1).length;
      const w = nb.flat().filter((v) => v === 2).length;
      setOver(true);
      setNote("");
      if (b !== w) setWins((s) => ({ ...s, [b > w ? 1 : 2]: s[b > w ? 1 : 2] + 1 }));
    }
  };

  useEffect(() => {
    if (!cpuTurn || !moves.length) return;
    const t = setTimeout(() => {
      const scored = moves.map((m) => ({ m, s: WEIGHTS[m.r][m.c] + m.f.length + Math.random() * 3 }));
      scored.sort((a, b) => b.s - a.s);
      play(scored[0].m.r, scored[0].m.c);
    }, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cpuTurn, board, moves]);

  const reset = () => {
    setBoard(initial());
    setTurn(1);
    setOver(false);
    setNote("");
    setLast(null);
  };
  const changeMode = (m: Mode) => {
    setMode(m);
    setWins({ 1: 0, 2: 0 });
    reset();
  };

  const name = (p: P) => (mode === "cpu" ? (p === 1 ? "You" : "Computer") : p === 1 ? "Black" : "White");

  return (
    <div className="mx-auto max-w-2xl">
      <GameHeader title="Reversi" onBack={onBack}>
        <ModeToggle mode={mode} onChange={changeMode} />
      </GameHeader>

      <div className="flex flex-wrap justify-center gap-3">
        <ScoreCard label={`${name(1)} (⚫ ${black})`} score={wins[1]} color="bg-stone-900" active={!over && turn === 1} />
        <ScoreCard label={`${name(2)} (⚪ ${white})`} score={wins[2]} color="bg-white" active={!over && turn === 2} />
      </div>

      <StatusBar>
        {over ? (
          black === white ? "It's a tie!" : `🎉 ${name(black > white ? 1 : 2)} ${mode === "cpu" && black > white ? "win" : "wins"} ${Math.max(black, white)}–${Math.min(black, white)}!`
        ) : (
          <>
            {note && <div className="text-sm text-amber-300">{note}</div>}
            {cpuTurn ? "Computer is thinking…" : `${name(turn)}${name(turn) === "You" ? "r" : "'s"} turn`}
          </>
        )}
      </StatusBar>

      <div className="mx-auto grid aspect-square w-full max-w-lg grid-cols-8 gap-[3px] rounded-2xl bg-emerald-950 p-2 shadow-2xl ring-4 ring-amber-900">
        {board.map((row, r) =>
          row.map((v, c) => {
            const hint = !over && !cpuTurn && moves.some((m) => m.r === r && m.c === c);
            return (
              <button
                key={`${r}-${c}`}
                onClick={() => (!cpuTurn ? play(r, c) : undefined)}
                className={cn(
                  "relative flex items-center justify-center rounded-sm bg-emerald-600",
                  hint && "cursor-pointer hover:bg-emerald-500"
                )}
              >
                {v !== 0 && (
                  <span
                    className={cn(
                      "h-[80%] w-[80%] rounded-full shadow-md transition-colors duration-500",
                      v === 1 ? "bg-stone-900 ring-2 ring-stone-700" : "bg-white ring-2 ring-stone-300",
                      last && last[0] === r && last[1] === c && "outline outline-2 outline-amber-300"
                    )}
                  />
                )}
                {hint && <span className="absolute h-[22%] w-[22%] rounded-full bg-black/30" />}
              </button>
            );
          })
        )}
      </div>

      <div className="mt-6 flex justify-center">
        <PrimaryButton onClick={reset}>{over ? "Play again" : "Restart game"}</PrimaryButton>
      </div>
    </div>
  );
}
