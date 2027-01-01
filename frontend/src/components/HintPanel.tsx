import { Lightbulb } from "lucide-react";

const MAX_HINTS = 2;

interface ClueButtonProps {
  used: number;
  onReveal: () => void;
  disabled: boolean;
}

export function ClueButton({ used, onReveal, disabled }: ClueButtonProps) {
  const left = MAX_HINTS - used;
  return (
    <button
      type="button"
      disabled={disabled || left === 0}
      onClick={(event) => {
        // After a mouse or touch press, let go of focus so Enter submits the guess, not another clue.
        if (event.detail > 0) event.currentTarget.blur();
        onReveal();
      }}
      className="flex h-11 items-center gap-2 rounded-full bg-surface px-4.5 font-bold text-text transition active:scale-95 disabled:text-text-dim"
    >
      <Lightbulb size={18} aria-hidden />
      {left === 0 ? "No clues left" : `Clue (${left} left)`}
    </button>
  );
}

export function ClueList({ clues }: { clues: string[] }) {
  if (clues.length === 0) return null;
  return (
    <ul className="flex flex-col gap-1" aria-live="polite">
      {clues.map((clue) => (
        <li key={clue} className="animate-rise leading-snug font-medium">
          {clue}
        </li>
      ))}
    </ul>
  );
}
