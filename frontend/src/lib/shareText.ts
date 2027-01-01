import type { Difficulty } from "../api/types";
import type { GuessResult } from "../engine/types";
import { difficultyLabel } from "./difficulty";

const EMOJI: Record<GuessResult[number]["status"], string> = {
  correct: "🟢",
  present: "🟡",
  absent: "⚪",
};

export function buildShareText(params: {
  topicShortName: string;
  difficulty: Difficulty;
  dayNumber?: number;
  results: GuessResult[];
  maxAttempts: number;
  won: boolean;
  hintsUsed: number;
  url: string;
}): string {
  const { topicShortName, difficulty, dayNumber, results, maxAttempts, won, hintsUsed, url } = params;

  const grid = results.map((row) => row.map((r) => EMOJI[r.status]).join("")).join("\n");
  const day = dayNumber ? ` #${dayNumber}` : "";
  const score = won ? `${results.length}/${maxAttempts}` : `X/${maxAttempts}`;
  const clues = hintsUsed === 0 ? "no clues" : hintsUsed === 1 ? "1 clue" : `${hintsUsed} clues`;
  const dare = won ? "Can you beat me?" : "Can you get it?";

  return `Devle${day}: ${topicShortName}, ${difficultyLabel(difficulty)}\n${score}, ${clues}\n\n${grid}\n\n${dare}\n${url}`;
}

export async function shareOrCopy(text: string): Promise<"shared" | "copied" | "cancelled" | "failed"> {
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return "shared";
    } catch (err) {
      // Closing the share sheet is a choice, not a failure: don't copy behind the player's back.
      if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
