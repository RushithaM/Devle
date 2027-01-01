interface LetterBallsProps {
  /** One entry per letter; null is a letter that hasn't been found yet. */
  letters: (string | null)[];
  label: string;
  className?: string;
  /** Pop the letters in one after another. */
  reveal?: boolean;
}

/** A row of round letters that shrinks to fit, however long the answer is. */
export function LetterBalls({ letters, label, className = "max-w-11", reveal = false }: LetterBallsProps) {
  return (
    <div role="img" aria-label={label} className="flex w-full justify-center gap-[2%]">
      {letters.map((letter, i) => (
        <div
          key={i}
          style={reveal ? { animationDelay: `${0.45 + i * 0.07}s` } : undefined}
          className={`@container flex aspect-square min-w-0 flex-1 items-center justify-center rounded-full border-[1.5px] ${className} ${reveal ? "animate-badge" : ""} ${
            letter ? "border-correct bg-correct text-ink" : "border-tile-line"
          }`}
        >
          <span className="leading-none font-extrabold" style={{ fontSize: "50cqi" }}>
            {letter}
          </span>
        </div>
      ))}
    </div>
  );
}
