import { Delete } from "lucide-react";
import type { KeyboardState, LetterStatus } from "../engine/types";

interface KeyboardProps {
  keyboardState: KeyboardState;
  onKey: (letter: string) => void;
  onEnter: () => void;
  onBackspace: () => void;
  disabled: boolean;
}

const ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
];

const STATUS_CLASS: Record<LetterStatus, string> = {
  correct: "bg-correct text-correct-contrast",
  present: "bg-present text-present-contrast",
  absent: "text-key-off line-through",
};

const STATUS_LABEL: Record<LetterStatus, string> = {
  correct: "right place",
  present: "wrong place",
  absent: "not in the answer",
};

const KEY_CLASS =
  "flex h-[min(2.875rem,6.4dvh)] min-w-0 items-center justify-center rounded-full font-bold transition active:scale-90 disabled:opacity-60";

export function Keyboard({ keyboardState, onKey, onEnter, onBackspace, disabled }: KeyboardProps) {
  return (
    <div
      role="group"
      aria-label="On-screen keyboard"
      className="flex w-full flex-col gap-1 rounded-t-[1.875rem] bg-tray px-2.5 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] text-text lg:rounded-[2.125rem] lg:px-4"
    >
      {ROWS.map((row, i) => (
        <div key={i} className="flex justify-center gap-0.5">
          {row.map((key) => {
            if (key === "ENTER") {
              return (
                <button
                  key={key}
                  type="button"
                  data-key
                  disabled={disabled}
                  onClick={onEnter}
                  aria-label="Submit guess"
                  className={`${KEY_CLASS} flex-[1.6] text-sm`}
                >
                  ENTER
                </button>
              );
            }
            if (key === "BACKSPACE") {
              return (
                <button
                  key={key}
                  type="button"
                  data-key
                  disabled={disabled}
                  onClick={onBackspace}
                  aria-label="Delete letter"
                  className={`${KEY_CLASS} flex-[1.6]`}
                >
                  <Delete size={22} aria-hidden />
                </button>
              );
            }
            const status = keyboardState[key];
            return (
              <button
                key={key}
                type="button"
                data-key
                disabled={disabled}
                onClick={() => onKey(key)}
                aria-label={status ? `${key}, ${STATUS_LABEL[status]}` : key}
                className={`${KEY_CLASS} flex-1 text-xl ${status ? STATUS_CLASS[status] : ""}`}
              >
                {key}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
