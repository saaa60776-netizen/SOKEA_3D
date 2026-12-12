import { cn } from "../utils/cn";

export type Mode = "cpu" | "2p";

export function ModeToggle({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  return (
    <div className="inline-flex rounded-full bg-black/30 p-1 text-sm font-semibold">
      {([
        ["cpu", "vs Computer"],
        ["2p", "2 Players"],
      ] as const).map(([m, label]) => (
        <button
          key={m}
          onClick={() => onChange(m)}
          className={cn(
            "rounded-full px-4 py-1.5 transition",
            mode === m ? "bg-amber-400 text-stone-900 shadow" : "text-amber-100/80 hover:text-white"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function ScoreCard({
  label,
  score,
  active,
  color,
}: {
  label: string;
  score: number;
  active?: boolean;
  color: string;
}) {
  return (
    <div
      className={cn(
        "flex min-w-[7rem] items-center gap-3 rounded-2xl border px-4 py-2 transition",
        active ? "border-amber-300 bg-amber-300/15 shadow-lg shadow-amber-500/10" : "border-white/10 bg-black/20"
      )}
    >
      <span className={cn("h-4 w-4 rounded-full ring-2 ring-white/30", color)} />
      <div className="leading-tight">
        <div className="text-xs uppercase tracking-wide text-amber-100/70">{label}</div>
        <div className="text-xl font-bold text-white">{score}</div>
      </div>
    </div>
  );
}

export function GameHeader({
  title,
  onBack,
  children,
}: {
  title: string;
  onBack: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <button
        onClick={onBack}
        className="rounded-full bg-black/30 px-4 py-2 text-sm font-semibold text-amber-100 transition hover:bg-black/50"
      >
        ← All games
      </button>
      <h2 className="font-serif text-3xl font-bold text-amber-100">{title}</h2>
      <div>{children}</div>
    </div>
  );
}

export function StatusBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-5 min-h-[2.5rem] text-center text-lg font-semibold text-amber-50">{children}</div>
  );
}

export function PrimaryButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="rounded-full bg-amber-400 px-6 py-2.5 font-bold text-stone-900 shadow-lg transition hover:bg-amber-300 active:scale-95"
    >
      {children}
    </button>
  );
}
