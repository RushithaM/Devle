import { useEffect, useRef } from "react";

const COLOUR_TOKENS = ["--correct", "--present", "--accent", "--level"];
const GRAVITY = 1150;
/** Share of speed left after one second; high drag gives the quick burst, then the slow flutter. */
const DRAG = 0.16;

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  round: boolean;
  colour: string;
  angle: number;
  spin: number;
  flip: number;
  flipSpeed: number;
  sway: number;
  delay: number;
}

const between = (min: number, max: number) => min + Math.random() * (max - min);

/** Fires from both lower corners of the screen, up and towards the middle. */
function createPieces(width: number, height: number, colours: string[]): Piece[] {
  const perSide = width < 640 ? 55 : 90;
  // Reach the upper part of the screen whatever its size.
  const power = Math.sqrt(height) * 62;
  return [0, 1].flatMap((side) =>
    Array.from({ length: perSide }, (_, i) => {
      const direction = side === 0 ? 1 : -1;
      const tilt = between(0.1, width < 640 ? 0.5 : 0.95);
      const speed = power * between(0.55, 1.1);
      const size = between(7, 12);
      const round = i % 4 === 0;
      return {
        x: side === 0 ? -10 : width + 10,
        y: height * 0.8,
        vx: Math.sin(tilt) * speed * direction,
        vy: -Math.cos(tilt) * speed,
        width: size,
        height: round ? size : size * between(0.45, 0.7),
        round,
        colour: colours[i % colours.length]!,
        angle: between(0, Math.PI * 2),
        spin: between(-5, 5),
        flip: between(0, Math.PI * 2),
        flipSpeed: between(5, 12),
        sway: between(0, Math.PI * 2),
        delay: between(0, 0.22),
      };
    }),
  );
}

/** One burst when a riddle is solved. It falls off the screen and leaves nothing behind. */
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;

    const theme = getComputedStyle(document.documentElement);
    const colours = COLOUR_TOKENS.map((token) => theme.getPropertyValue(token).trim());
    let pieces = createPieces(width, height, colours);
    let previous: number | null = null;
    let elapsed = 0;
    let frame = 0;

    const draw = (now: number) => {
      // After a stutter or a hidden tab, carry on smoothly instead of jumping ahead.
      const dt = previous === null ? 0 : Math.min((now - previous) / 1000, 1 / 30);
      previous = now;
      elapsed += dt;
      const slow = DRAG ** dt;

      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      for (const piece of pieces) {
        if (elapsed < piece.delay) continue;
        piece.vx *= slow;
        piece.vy = piece.vy * slow + GRAVITY * dt * 0.62;
        piece.x += (piece.vx + Math.sin(elapsed * 3 + piece.sway) * 28) * dt;
        piece.y += piece.vy * dt;
        piece.angle += piece.spin * dt;
        piece.flip += piece.flipSpeed * dt;

        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(piece.angle);
        // Squashing one side as it turns reads as paper tumbling.
        context.scale(1, Math.cos(piece.flip));
        context.fillStyle = piece.colour;
        context.beginPath();
        if (piece.round) context.arc(0, 0, piece.width / 2, 0, Math.PI * 2);
        else context.roundRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height, 1.5);
        context.fill();
        context.restore();
      }

      pieces = pieces.filter((piece) => piece.y < height + 20 || piece.vy < 0);
      if (pieces.length > 0) frame = requestAnimationFrame(draw);
      else context.clearRect(0, 0, width, height);
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 size-full" />;
}
