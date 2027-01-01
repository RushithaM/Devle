import type { ReactNode } from "react";
import { LetterBalls } from "./LetterBalls";

const INK = "#14121f";
const LIME = "#e6ff5a";
const WHITE = "#ffffff";
const VIOLET = "#4b37c9";
const LAVENDER = "#8b78ff";
const CORAL = "#ff7452";

function Letter({
  x,
  y,
  size,
  fill,
  rotate = 0,
  children,
}: {
  x: number;
  y: number;
  size: number;
  fill: string;
  rotate?: number;
  children: ReactNode;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fill={fill}
      textAnchor="middle"
      dominantBaseline="central"
      transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
    >
      {children}
    </text>
  );
}

/** Letters piled like plates; the bottom one lands first. */
function Stack() {
  const plates = [
    { x: 100, width: 92, fill: CORAL },
    { x: 92, width: 108, fill: LIME },
    { x: 106, width: 112, fill: WHITE },
    { x: 96, width: 128, fill: LAVENDER },
    { x: 102, width: 140, fill: VIOLET },
  ];
  return plates.map(({ x, width, fill }, i) => (
    <g key={i} className="animate-drop" style={{ animationDelay: `${(4 - i) * 0.16}s` }}>
      <rect x={x - width / 2} y={8 + i * 37} width={width} height={36} rx={13} fill={fill} />
      <Letter x={x} y={27 + i * 37} size={29} fill={fill === VIOLET ? WHITE : INK}>
        {"STACK"[i]}
      </Letter>
    </g>
  ));
}

/** The word chasing its own tail around a ring. */
function Loop() {
  return (
    <>
      <circle cx={100} cy={100} r={66} fill="none" stroke={VIOLET} strokeWidth={50} />
      {[..."LOOPLOOP"].map((letter, i) => {
        const angle = ((i * 45 - 90) * Math.PI) / 180;
        return (
          <Letter
            key={i}
            x={100 + 66 * Math.cos(angle)}
            y={100 + 66 * Math.sin(angle)}
            size={34}
            rotate={i * 45}
            fill={i < 4 ? LIME : WHITE}
          >
            {letter}
          </Letter>
        );
      })}
    </>
  );
}

/** A root, two children and a leaf. */
function Tree() {
  const nodes = [
    { x: 100, y: 36, fill: LIME },
    { x: 52, y: 102, fill: WHITE },
    { x: 148, y: 102, fill: WHITE },
    { x: 148, y: 168, fill: CORAL },
  ];
  return (
    <>
      <path d="M52 102L100 36L148 102V168" fill="none" stroke="var(--text)" strokeWidth={7} />
      {nodes.map(({ x, y, fill }, i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={28} fill={fill} />
          <Letter x={x} y={y + 1} size={33} fill={INK}>
            {"TREE"[i]}
          </Letter>
        </g>
      ))}
    </>
  );
}

/** One letter that isn't where it should be. */
function Bug() {
  return (
    <>
      <Letter x={34} y={92} size={84} fill="var(--text)">
        B
      </Letter>
      <Letter x={88} y={92} size={84} fill="var(--text)">
        U
      </Letter>
      <Letter x={154} y={118} size={84} fill={CORAL} rotate={158}>
        G
      </Letter>
    </>
  );
}

/** Boxes in a row, counted from zero. */
function ArrayWord() {
  return [..."ARRAY"].map((letter, i) => (
    <g key={i}>
      <rect x={4 + i * 39} y={74} width={36} height={46} rx={9} fill={i % 2 ? WHITE : VIOLET} />
      <Letter x={22 + i * 39} y={98} size={28} fill={i % 2 ? INK : LIME}>
        {letter}
      </Letter>
      <Letter x={22 + i * 39} y={138} size={20} fill="var(--text)">
        {i}
      </Letter>
    </g>
  ));
}

/**
 * Words that act out what they mean. To add one, draw it in a 200 x 200 box
 * and list it here; every other answer falls back to plain letter balls.
 */
const DRAWN: Record<string, () => ReactNode> = {
  STACK: Stack,
  LOOP: Loop,
  TREE: Tree,
  BUG: Bug,
  ARRAY: ArrayWord,
};

export function WordArt({ word }: { word: string }) {
  const Drawing = DRAWN[word];
  if (!Drawing) {
    return (
      <div className="w-full max-w-sm py-8">
        <LetterBalls letters={[...word]} colourful bounce label={word} />
      </div>
    );
  }
  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={word}
      className="size-58 overflow-visible font-display"
    >
      <Drawing />
    </svg>
  );
}
