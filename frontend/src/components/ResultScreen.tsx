import { ArrowRight, ChartNoAxesColumn, Clock, Flame, Lightbulb } from "lucide-react";
import { useEffect, useState } from "react";
import type { Difficulty } from "../api/types";
import type { GuessResult } from "../engine/types";
import { timeUntilNextRiddle } from "../lib/nextRiddle";
import { buildShareText, shareOrCopy } from "../lib/shareText";
import { Confetti } from "./Confetti";
import { Header, StatsLink } from "./Header";
import { LetterBalls } from "./LetterBalls";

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
  /** Just solved, rather than reopened later. */
  celebrate: boolean;
  hintsUsed: number;
  streak?: number;
  dayNumber?: number;
  topicShortName: string;
  difficulty: Difficulty;
  onDone: () => void;
  /** Opens another unplayed riddle. */
  onNext: () => void;
  findingNext: boolean;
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
  celebrate,
  hintsUsed,
  streak,
  dayNumber,
  topicShortName,
  difficulty,
  onDone,
  onNext,
  findingNext,
}: ResultScreenProps) {
  const [shareStatus, setShareStatus] = useState<keyof typeof SHARE_LABEL>("idle");
  const [showMeaning, setShowMeaning] = useState(false);
  const nextRiddle = useNextRiddle();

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
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      {won && celebrate && <Confetti />}
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-5.5 pb-8">
        <Header onBack={onDone} backLabel="Back to today" title="DEVLE">
          <StatsLink />
        </Header>

        <main className="my-auto flex flex-col items-center gap-6 py-4 text-center">
          <span
            className={`flex size-20 animate-badge items-center justify-center rounded-full text-ink ${
              won ? "bg-correct" : "bg-present"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden
              className="size-10.5 fill-none stroke-current"
              strokeWidth={3.25}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {(won ? ["M4 12.5l5.2 5.2L20 7"] : ["M6 6l12 12", "M18 6L6 18"]).map((path, i) => (
                <path key={path} d={path} pathLength={1} className="animate-draw" style={{ animationDelay: `${0.28 + i * 0.16}s` }} />
              ))}
            </svg>
          </span>
          <h1 className="text-[2.5rem] leading-[1.08] font-extrabold tracking-tight whitespace-pre-line">
            {won ? `Solved in\n${results.length} ${results.length === 1 ? "guess" : "guesses"}!` : "Not this time!"}
          </h1>
          <p className="text-lg leading-snug">
            The answer was
            <strong className="block font-extrabold">{challenge.answer}</strong>
          </p>
          {won && <LetterBalls letters={[...challenge.answer]} label={challenge.answer} reveal />}

          <ul className="flex w-full flex-col gap-3 rounded-2xl border border-border bg-surface px-5 py-4 text-left font-medium">
            {typeof streak === "number" && streak > 0 && (
              <li className="flex items-center gap-3.5">
                <Flame size={22} aria-hidden className="fill-present" />
                {streak}-day streak
              </li>
            )}
            {won && (
              <li className="flex items-center gap-3.5">
                <ChartNoAxesColumn size={22} aria-hidden />
                {results.length} / {maxAttempts} guesses
              </li>
            )}
            {hintsUsed > 0 && (
              <li className="flex items-center gap-3.5">
                <Lightbulb size={22} aria-hidden />
                {hintsUsed} {hintsUsed === 1 ? "clue" : "clues"} used
              </li>
            )}
            <li className="flex items-center gap-3.5">
              <Clock size={22} aria-hidden />
              New riddles in {nextRiddle}
            </li>
          </ul>

          <div className="flex w-full flex-col gap-3">
            <button type="button" onClick={onNext} disabled={findingNext} className="btn btn-primary">
              {won ? "Play next riddle" : "Try another riddle"}
              <ArrowRight size={20} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setShowMeaning((shown) => !shown)}
              aria-expanded={showMeaning}
              className="btn btn-outline"
            >
              {showMeaning ? "Show less" : won ? "Learn more" : "View solution"}
            </button>
            <button type="button" onClick={() => void handleShare()} className="h-11 font-semibold">
              <span aria-live="polite">{SHARE_LABEL[shareStatus]}</span>
            </button>
          </div>

          {showMeaning && (
            <div className="flex w-full animate-rise flex-col gap-5 rounded-2xl bg-sand p-5 text-left leading-relaxed">
              <section>
                <h2 className="font-extrabold">What it means</h2>
                <p>{challenge.explanation}</p>
              </section>
              {challenge.interviewTip && (
                <section>
                  <h2 className="font-extrabold">Good to know</h2>
                  <p>{challenge.interviewTip}</p>
                </section>
              )}
              {challenge.relatedConcepts.length > 0 && (
                <section>
                  <h2 className="font-extrabold">Related</h2>
                  <p>{challenge.relatedConcepts.join(", ")}</p>
                </section>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
