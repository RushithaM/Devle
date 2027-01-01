import { Lightbulb } from "lucide-react";
import { Sheet } from "./Sheet";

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
      className="btn shrink-0 bg-sand px-4 short:min-h-11 text-[0.9375rem]"
    >
      <Lightbulb size={19} aria-hidden className="fill-present" />
      {left === 0 ? "No clues left" : `Clue (${left} left)`}
    </button>
  );
}

export function ClueList({ clues }: { clues: string[] }) {
  if (clues.length === 0) return null;
  return (
    <ul className="flex flex-col gap-1" aria-live="polite">
      {clues.map((clue) => (
        <li key={clue} className="flex animate-rise gap-2 text-[0.9375rem] leading-snug text-text-dim">
          <Lightbulb size={17} aria-hidden className="mt-0.5 shrink-0 fill-present text-text" />
          {clue}
        </li>
      ))}
    </ul>
  );
}

/** Shows a clue the moment it's revealed; afterwards it stays with the riddle. */
export function ClueSheet({ clue, onClose }: { clue: string; onClose: () => void }) {
  return (
    <Sheet title="Clue" onClose={onClose}>
      <p className="flex items-start gap-3.5 text-lg leading-snug">
        <Lightbulb size={28} aria-hidden className="mt-0.5 shrink-0 fill-present" />
        {clue}
      </p>
    </Sheet>
  );
}
