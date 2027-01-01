/** The tumbling wordmark. Letters are drawn as outlines (Lilita One) so it never waits on a font. */
const LETTERS = [
  { char: "D", x: 40, y: 794, rotate: -8, width: 616, path: "M50 46V646Q50 671 62 686Q75 700 95 700H262Q421 700 504 620Q586 540 586 368Q586 0 272 0H101Q50 0 50 46ZM242 510V211Q242 190 245 184Q248 179 263 179Q318 179 346 220Q375 261 375 356Q375 452 346 481Q316 510 252 510Z" },
  { char: "E", x: 678, y: 884, rotate: 6, width: 493, path: "M375 422Q394 422 394 352Q394 331 390 302Q385 274 373 274H246V174H430Q447 174 453 130Q456 111 456 90Q456 68 450 34Q444 0 430 0H88Q50 0 50 31V674Q50 700 73 700H431Q452 700 452 612Q452 523 431 523H246V422Z" },
  { char: "V", x: 1193, y: 764, rotate: -7, width: 661, path: "M11 687Q11 692 54 696Q98 701 126 701Q237 701 242 672L328 232L409 672Q415 701 533 701Q562 701 606 697Q650 693 650 688L473 26Q469 10 414 5Q329 -4 260 2Q190 7 186 21Z" },
  { char: "L", x: 1876, y: 874, rotate: 9, width: 435, path: "M40 59V681Q40 702 142 702Q243 702 243 681V191H397Q415 191 422 144Q425 121 425 97Q425 73 422 48Q414 0 396 0H88Q66 0 53 18Q40 36 40 59Z" },
  { char: "E", x: 2333, y: 794, rotate: -8, width: 493, path: "M375 422Q394 422 394 352Q394 331 390 302Q385 274 373 274H246V174H430Q447 174 453 130Q456 111 456 90Q456 68 450 34Q444 0 430 0H88Q50 0 50 31V674Q50 700 73 700H431Q452 700 452 612Q452 523 431 523H246V422Z" },
];

const CAP_HEIGHT = 704;

export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 2868 944" role="img" aria-label="Devle" className={className}>
      {LETTERS.map((letter, i) => (
        <path
          key={i}
          d={letter.path}
          className={letter.char === "V" ? "fill-logo-odd" : "fill-logo"}
          transform={`translate(${letter.x} ${letter.y}) rotate(${letter.rotate} ${letter.width / 2} ${-CAP_HEIGHT / 2}) scale(1 -1)`}
        />
      ))}
    </svg>
  );
}
