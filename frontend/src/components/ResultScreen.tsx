import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import type { Difficulty } from "../api/types";
import type { GuessResult } from "../engine/types";
import { timeUntilNextRiddle } from "../lib/nextRiddle";
import { buildShareText, shareOrCopy } from "../lib/shareText";
import { Confetti } from "./Confetti";
import { WordArt } from "./WordArt";

interface ResultChallenge {
  answer: string;
  explanation: string;
  relatedConcepts: string[];
  interviewTip?: string | null;
}

interface ResultScreenProps {
  challenge: ResultChallenge;
  results: GuessResult[];
  maxAttempts: number;
  won: boolean;
  hintsUsed: number;
  streak?: number;
  dayNumber?: number;
  topicShortName: string;
  difficulty: Difficulty;
  onDone: () => void;
}

const SHARE_LABEL = {
  idle: "Challenge a friend",
  shared: "Challenge sent",
  copied: "Copied, now paste it",
  failed: "Couldn't copy, try again",
};

function useNextRiddle(): string {
  const [left, setLeft] = useState(() => timeUntilNextRiddle());
  useEffect(() => {
    const timer = window.setInterval(() => setLeft(timeUntilNextRiddle()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  return left;
}

export function ResultScreen({
  challenge,
  results,
  maxAttempts,
  won,
  hintsUsed,
  streak,
  dayNumber,
  topicShortName,
  difficulty,
  onDone,
}: ResultScreenProps) {
  const [shareStatus, setShareStatus] = useState<keyof typeof SHARE_LABEL>("idle");
  const nextRiddle = useNextRiddle();
  const clues = hintsUsed === 0 ? "" : hintsUsed === 1 ? " You used 1 clue." : ` You used ${hintsUsed} clues.`;

  const handleShare = async () => {
    const outcome = await shareOrCopy(
      buildShareText({
        topicShortName,
        difficulty,
        dayNumber,
        results,
        maxAttempts,
        won,
        hintsUsed,
        url: window.location.origin,
      }),
    );
    if (outcome === "cancelled") return;
    setShareStatus(outcome);
    window.setTimeout(() => setShareStatus("idle"), 2500);
  };

  return (
    <div className="stage relative flex min-h-dvh flex-col overflow-hidden text-text">
      {won && <Confetti />}

      <div className="relative mx-auto flex w-full max-w-xl flex-col items-center px-5 pt-2.5 pb-7 text-center">
        <button
          type="button"
          onClick={onDone}
          aria-label="Back to today"
          className="-ml-2.5 flex size-11 items-center justify-center self-start rounded-full"
        >
          <ArrowLeft size={24} />
        </button>
        <WordArt word={challenge.answer} />
        <h1 className="mt-5 font-display text-5xl leading-none">
          {won ? `Solved in ${results.length}!` : "Not this time"}
        </h1>
        <p className="mt-3 text-lg font-semibold">
          The answer was {challenge.answer}.{clues}
        </p>
      </div>

      <div className="relative flex flex-1 flex-col rounded-t-[2.125rem] bg-surface">
        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-5.5 pt-6.5 pb-6">
          <button type="button" onClick={() => void handleShare()} className="btn-chunky h-15.5 text-2xl">
            <span aria-live="polite">{SHARE_LABEL[shareStatus]}</span>
          </button>

          <section>
            <h2 className="font-display text-xl text-link">What it means</h2>
            <p className="mt-1 text-lg leading-normal">{challenge.explanation}</p>
          </section>

          {challenge.interviewTip && (
            <section>
              <h2 className="font-display text-xl text-link">Good to know</h2>
              <p className="mt-1 text-lg leading-normal">{challenge.interviewTip}</p>
            </section>
          )}

          {challenge.relatedConcepts.length > 0 && (
            <section>
              <h2 className="font-display text-xl text-link">Related</h2>
              <p className="mt-1 text-lg leading-normal">{challenge.relatedConcepts.join(", ")}</p>
            </section>
          )}

          <div className="mt-auto flex items-center justify-between gap-4 rounded-[1.625rem] bg-lime px-5 py-3.5 text-ink">
            <div>
              <p className="font-display text-2xl leading-tight">
                {typeof streak === "number" && streak > 0 ? `${streak}-day streak` : "More tomorrow"}
              </p>
              <p className="font-medium">Next riddle in {nextRiddle}</p>
            </div>
            <button type="button" onClick={onDone} className="h-11 shrink-0 font-bold underline underline-offset-4">
              More riddles
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
