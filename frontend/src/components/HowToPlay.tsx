import { useState, type ReactNode } from "react";
import { Sheet } from "./Sheet";

const LEGEND = [
  { swatch: "bg-correct text-ink", text: "Right letter, right place" },
  { swatch: "bg-present text-ink", text: "Right letter, wrong place" },
  { swatch: "bg-absent text-absent-contrast", text: "Not in the answer" },
];

interface HowToPlayProps {
  maxAttempts?: number;
  className: string;
  children: ReactNode;
}

export function HowToPlay({ maxAttempts = 6, className, children }: HowToPlayProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" aria-label="How to play" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      {open && (
        <Sheet title="How to play" onClose={() => setOpen(false)}>
          <p className="leading-snug">Solve the riddle in {maxAttempts} guesses. Stuck? You have two clues.</p>
          <ul className="mt-4 flex flex-col gap-2.5">
            {LEGEND.map(({ swatch, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span
                  aria-hidden
                  className={`flex size-8 items-center justify-center rounded-full font-extrabold ${swatch}`}
                >
                  A
                </span>
                {text}
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </>
  );
}
