interface LetterBallsProps {
  /** One entry per letter; null is a letter that hasn't been found yet. */
  letters: (string | null)[];
  /** Colour every ball (home screen, solved word) instead of only the found ones. */
  colourful?: boolean;
  bounce?: boolean;
  label: string;
}

const TILT = [-14, 10, -6, 16, -10];
const LIFT = [10, -12, 8, -6, 12];
const COLOURS = [
  "bg-present text-present-contrast",
  "bg-white text-ink",
  "bg-lime text-ink",
  "bg-white text-ink",
  "bg-coral text-ink",
];

/** A row of round letters that shrinks to fit, however long the answer is. */
export function LetterBalls({ letters, colourful = false, bounce = false, label }: LetterBallsProps) {
  return (
    <div role="img" aria-label={label} className="flex w-full justify-center gap-[1.5%]">
      {letters.map((letter, i) => {
        const colour = colourful
          ? COLOURS[i % COLOURS.length]
          : letter
            ? "bg-lime text-ink"
            : "bg-white text-violet";
        return (
          <div
            key={i}
            className="min-w-0 max-w-17 flex-1"
            style={bounce ? { translate: `0 ${LIFT[i % LIFT.length]}px` } : undefined}
          >
            <div
              className={`@container flex aspect-square items-center justify-center rounded-full ${colour} ${
                bounce ? "animate-bob" : ""
              }`}
              style={bounce ? { animationDelay: `${i * 0.18}s` } : undefined}
            >
              <span
                className="font-display leading-none"
                style={{ fontSize: "56cqi", rotate: colourful ? `${TILT[i % TILT.length]}deg` : undefined }}
              >
                {letter ?? "?"}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
