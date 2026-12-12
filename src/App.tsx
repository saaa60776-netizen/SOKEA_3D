import { useState } from "react";
import TicTacToe from "./games/TicTacToe";
import ConnectFour from "./games/ConnectFour";
import Reversi from "./games/Reversi";

type GameId = "ttt" | "c4" | "rev";

const GAMES: { id: GameId; title: string; blurb: string; players: string; time: string; preview: React.ReactNode; accent: string }[] = [
  {
    id: "ttt",
    title: "Tic-Tac-Toe",
    blurb: "A 5×5 twist on Xs and Os. Get four in a row to win, against a friend or computer.",
    players: "1–2 players",
    time: "1 min",
    accent: "from-sky-500 to-indigo-600",
    preview: (
      <div className="grid grid-cols-5 gap-1.5 text-xl font-black">
        {["X", "", "O", "", "", "", "X", "", "", "", "", "", "X", "", "", "O", "", "", "X", "", "", "", "", "", "O"].map((c, i) => (
          <div key={i} className={`flex h-8 w-8 items-center justify-center rounded-md bg-amber-100 ${c === "X" ? "text-sky-600" : "text-rose-500"}`}>
            {c}
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "c4",
    title: "Connect Four",
    blurb: "Drop discs and line up four in a row — horizontally, vertically or diagonally.",
    players: "1–2 players",
    time: "5 min",
    accent: "from-red-500 to-orange-500",
    preview: (
      <div className="grid grid-cols-5 gap-1.5 rounded-xl bg-blue-700 p-2">
        {[0,0,0,0,0, 0,0,0,0,0, 0,0,2,0,0, 0,1,1,2,0, 1,2,1,1,2].map((v, i) => (
          <div key={i} className={`h-7 w-7 rounded-full ${v === 0 ? "bg-blue-950" : v === 1 ? "bg-red-500" : "bg-yellow-300"}`} />
        ))}
      </div>
    ),
  },
  {
    id: "rev",
    title: "Reversi",
    blurb: "Outflank your opponent to flip their discs. Easy to learn, tough to master.",
    players: "1–2 players",
    time: "15 min",
    accent: "from-emerald-500 to-teal-600",
    preview: (
      <div className="grid grid-cols-5 gap-0.5 rounded-lg bg-emerald-950 p-1.5">
        {[0,0,0,0,0, 0,1,2,0,0, 0,2,1,1,0, 0,1,2,2,0, 0,0,0,0,0].map((v, i) => (
          <div key={i} className="flex h-8 w-8 items-center justify-center bg-emerald-600">
            {v !== 0 && <div className={`h-6 w-6 rounded-full ${v === 1 ? "bg-stone-900" : "bg-white"}`} />}
          </div>
        ))}
      </div>
    ),
  },
];

export default function App() {
  const [game, setGame] = useState<GameId | null>(null);
  const back = () => setGame(null);

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-900 via-amber-950 to-stone-900 text-amber-50">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        {game === null ? (
          <>
            <div className="mb-6 flex justify-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-black/30 px-4 py-1.5 text-sm font-semibold text-amber-100">
                <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold uppercase text-stone-900">Admin</span>
                NHOR SOKEA
              </span>
            </div>
            <header className="mb-12 text-center">
              <div className="mb-3 text-5xl">🎲♟️🎯</div>
              <h1 className="font-serif text-5xl font-extrabold tracking-tight text-amber-100 sm:text-6xl">Board Game Night</h1>
              <p className="mx-auto mt-4 max-w-xl text-lg text-amber-100/70">
                Pick a game, grab a friend — or challenge the computer. No setup, no pieces to lose.
              </p>
            </header>

            <div className="grid gap-6 md:grid-cols-3">
              {GAMES.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setGame(g.id)}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-black/25 text-left shadow-xl transition hover:-translate-y-1 hover:border-amber-300/60 hover:shadow-2xl"
                >
                  <div className={`flex h-48 items-center justify-center bg-gradient-to-br ${g.accent}`}>
                    <div className="transition group-hover:scale-110">{g.preview}</div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-serif text-2xl font-bold text-amber-100">{g.title}</h2>
                    <p className="mt-2 flex-1 text-sm text-amber-100/70">{g.blurb}</p>
                    <div className="mt-4 flex items-center justify-between text-xs font-semibold text-amber-200/80">
                      <span>👥 {g.players}</span>
                      <span>⏱ {g.time}</span>
                    </div>
                    <span className="mt-4 inline-block rounded-full bg-amber-400 py-2 text-center font-bold text-stone-900 group-hover:bg-amber-300">
                      Play now
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <footer className="mt-14 text-center text-sm text-amber-100/50">
              Made for game night 🍿 · Admin: <span className="font-semibold text-amber-200">NHOR SOKEA</span>
            </footer>
          </>
        ) : game === "ttt" ? (
          <TicTacToe onBack={back} />
        ) : game === "c4" ? (
          <ConnectFour onBack={back} />
        ) : (
          <Reversi onBack={back} />
        )}
      </div>
    </div>
  );
}
