const COLOURS = ["bg-correct", "bg-present", "bg-accent"];

/** Falls once down either side of the result, leaving the middle clear. */
const PIECES = Array.from({ length: 24 }, (_, i) => {
  const side = i % 2 ? "right" : "left";
  return {
    side,
    offset: 1 + ((i * 37) % 16),
    top: 20 + ((i * 53) % 44),
    rotate: (i * 47) % 80,
    round: i % 3 === 0,
    colour: COLOURS[i % COLOURS.length],
  };
});

export function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-80 max-w-xl sm:max-w-3xl">
      {PIECES.map(({ side, offset, top, rotate, round, colour }, i) => (
        <span
          key={i}
          className={`animate-drop absolute ${colour} ${round ? "size-3 rounded-full" : "h-2.5 w-4 rounded-sm"}`}
          style={{ [side]: `${offset}%`, top: `${top}%`, rotate: `${rotate}deg`, animationDelay: `${i * 25}ms` }}
        />
      ))}
    </div>
  );
}
