import { useRef } from "react";

const LEGEND = [
  { swatch: "bg-correct text-correct-contrast border-correct-edge", text: "Right letter, right place" },
  { swatch: "bg-present text-present-contrast border-present", text: "Right letter, wrong place" },
  { swatch: "bg-absent text-absent-contrast border-absent", text: "Not in the answer" },
];

export function HowToPlay({ maxAttempts = 6 }: { maxAttempts?: number }) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        aria-label="How to play"
        onClick={() => dialog.current?.showModal()}
        className="size-11 rounded-full font-display text-2xl text-text"
      >
        ?
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="how-to-play"
        className="m-auto w-[min(22rem,calc(100vw-2rem))] rounded-3xl bg-surface p-6 text-text backdrop:bg-ink/60"
      >
        <h2 id="how-to-play" className="font-display text-3xl">
          How to play
        </h2>
        <p className="mt-3 leading-snug">
          Solve the riddle in {maxAttempts} guesses. Stuck? You have two clues.
        </p>
        <ul className="mt-4 flex flex-col gap-2.5">
          {LEGEND.map(({ swatch, text }) => (
            <li key={text} className="flex items-center gap-3">
              <span
                aria-hidden
                className={`flex size-8 items-center justify-center rounded-full border-2 font-display ${swatch}`}
              >
                A
              </span>
              {text}
            </li>
          ))}
        </ul>
        <form method="dialog" className="mt-6">
          <button className="btn-chunky h-13 w-full text-xl">Got it</button>
        </form>
      </dialog>
    </>
  );
}
