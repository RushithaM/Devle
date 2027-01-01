import type { GuessResult, LetterStatus } from "../engine/types";

interface BoardProps {
  answerLength: number;
  maxAttempts: number;
  guesses: string[];
  results: GuessResult[];
  currentInput: string;
  invalidShake: boolean;
  /** The current row was submitted and is waiting for its colours. */
  checking?: boolean;
}

const STATUS_LABEL: Record<LetterStatus, string> = {
  correct: "right place",
  present: "wrong place",
  absent: "not in the answer",
};

const STATUS_CLASS: Record<LetterStatus, string> = {
  correct: "bg-correct text-correct-contrast border-correct-edge",
  present: "bg-present text-present-contrast border-present",
  absent: "bg-absent text-absent-contrast border-absent",
};

export function Board({
  answerLength,
  maxAttempts,
  guesses,
  results,
  currentInput,
  invalidShake,
  checking = false,
}: BoardProps) {
  const rows = Array.from({ length: maxAttempts }, (_, r) => r);
  const activeRow = guesses.length;
  // Long answers need the room for letters more than for gaps.
  const gap = answerLength > 9 ? "gap-0.5 sm:gap-1.5" : "gap-1.5 sm:gap-2";
  const finished = results[results.length - 1]?.every((letter) => letter.status === "correct");

  return (
    <div
      className="mx-auto flex flex-col gap-1.5 sm:gap-2"
      // Each circle is capped by the screen's height too, so the board and keyboard fit together.
      style={{ width: `min(100%, calc(${answerLength} * min(3.75rem, 7.2dvh)))` }}
      role="group"
      aria-label={`Guess board, ${maxAttempts} attempts of ${answerLength} letters each`}
    >
      {rows.map((r) => {
        const isSubmitted = r < guesses.length;
        const isActive = r === activeRow && !finished;
        const letters = isSubmitted
          ? guesses[r]!.split("")
          : isActive
            ? currentInput.padEnd(answerLength, " ").split("")
            : Array.from({ length: answerLength }, () => " ");

        return (
          <div
            key={r}
            className={`grid ${gap} ${isActive && invalidShake ? "animate-shake" : ""}`}
            style={{ gridTemplateColumns: `repeat(${answerLength}, minmax(0, 1fr))` }}
          >
            {letters.map((letter, i) => {
              const trimmed = letter.trim();
              const result = isSubmitted ? results[r]?.[i] : undefined;
              const filled = trimmed.length > 0;
              const look = result
                ? `${STATUS_CLASS[result.status]} animate-flip`
                : `bg-tile-empty text-text ${
                    filled ? `border-text ${checking ? "animate-checking" : "animate-pop"}` : isActive ? "border-tile-active" : "border-transparent"
                  }`;

              return (
                <div
                  key={i}
                  role="img"
                  className={`@container flex aspect-square items-center justify-center rounded-full border-2 select-none ${look}`}
                  style={{ animationDelay: result || (isActive && checking) ? `${i * 90}ms` : undefined }}
                  aria-label={
                    result ? `${trimmed}, ${STATUS_LABEL[result.status]}` : filled ? trimmed : "empty"
                  }
                >
                  <span className="font-display leading-none" style={{ fontSize: answerLength > 9 ? "72cqi" : "58cqi" }}>
                    {trimmed}
                  </span>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
