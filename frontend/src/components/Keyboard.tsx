import { Delete } from "lucide-react";
import type { KeyboardState, LetterStatus } from "../engine/types";

interface KeyboardProps {
  keyboardState: KeyboardState;
  onKey: (letter: string) => void;
  onBackspace: () => void;
  disabled: boolean;
}

const ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
];

const STATUS_CLASS: Record<LetterStatus, string> = {
  correct: "bg-correct text-ink",
  present: "bg-present text-ink",
  absent: "text-key-off line-through",
};

const STATUS_LABEL: Record<LetterStatus, string> = {
  correct: "right place",
  present: "wrong place",
  absent: "not in the answer",
};

const KEY_CLASS =
  "flex h-[min(2.875rem,5.9dvh)] short:h-[5.6dvh] min-w-0 items-center justify-center rounded-lg font-bold transition active:scale-90";

export function Keyboard({ keyboardState, onKey, onBackspace, disabled }: KeyboardProps) {
  return (
    <div
      role="group"
      aria-label="On-screen keyboard"
      className={`flex w-full flex-col gap-[min(0.375rem,0.8dvh)] transition-opacity ${disabled ? "opacity-60" : ""}`}
    >
      {ROWS.map((row, i) => (
        <div key={i} className="flex justify-center gap-1 sm:gap-1.5">
          {row.map((key) => {
            if (key === "BACKSPACE") {
              return (
                <button
                  key={key}
                  type="button"
                  data-key
                  disabled={disabled}
                  onClick={onBackspace}
                  aria-label="Delete letter"
                  className={`${KEY_CLASS} max-w-20 flex-[1.6] bg-key`}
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
                className={`${KEY_CLASS} max-w-13 flex-1 text-lg ${status ? STATUS_CLASS[status] : "bg-key"}`}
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
