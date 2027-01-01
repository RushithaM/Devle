import type { GuessResult } from "../engine/types";

const NUMBERS = ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** A short line the game says back after each guess. */
export function guessFeedback(results: GuessResult[], maxAttempts: number): string {
  const last = results[results.length - 1];
  if (!last) return `You have ${maxAttempts} guesses`;

  const placed = last.filter((letter) => letter.status === "correct").length;
  const misplaced = last.some((letter) => letter.status === "present");
  const left = last.length - placed;

  if (left === 0) return "Nailed it!";
  if (placed === 0) return misplaced ? "Right letters, wrong places" : "Not even warm. Try again!";

  const mood = left === 1 ? "So close!" : placed / last.length >= 0.5 ? "Hot!" : "Getting warm!";
  return `${NUMBERS[placed] ?? placed} in place. ${mood}`;
}

/** Letters the player has put in the right place so far, in any guess. */
export function knownLetters(results: GuessResult[], answerLength: number): (string | null)[] {
  return Array.from(
    { length: answerLength },
    (_, i) => results.find((result) => result[i]?.status === "correct")?.[i]?.letter ?? null,
  );
}
