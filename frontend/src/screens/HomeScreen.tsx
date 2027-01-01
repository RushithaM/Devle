import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDailyChallenge } from "../api/challenges";
import type { DailyPreview, Difficulty, GameStatus } from "../api/types";
import { DifficultyPicker } from "../components/DifficultyPicker";
import { Header } from "../components/Header";
import { LetterBalls } from "../components/LetterBalls";
import { Logo } from "../components/Logo";
import { TopicChip } from "../components/TopicChip";
import { riddleSize } from "../lib/riddleSize";
import { useAppData } from "../state/AppDataContext";

const RIDDLE_CLASS = {
  short: "text-[2.4rem] leading-[1.1]",
  medium: "text-3xl leading-tight",
  long: "text-2xl leading-snug",
};

const PLAY_LABEL: Record<GameStatus, string> = {
  PLAYING: "Keep guessing",
  WON: "See your result",
  LOST: "See the answer",
};

export function HomeScreen() {
  const navigate = useNavigate();
  const { streak, difficulty, setDifficulty, topics, profileReady } = useAppData();
  const [daily, setDaily] = useState<DailyPreview | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [changingDifficulty, setChangingDifficulty] = useState(false);

  useEffect(() => {
    if (!profileReady) return;
    let cancelled = false;
    setFailed(false);
    getDailyChallenge(difficulty)
      .then((preview) => {
        if (!cancelled) setDaily(preview);
      })
      .catch(() => {
        if (cancelled) return;
        setDaily(null);
        setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [difficulty, profileReady, attempt]);

  const handleDifficulty = useCallback(
    async (next: Difficulty) => {
      if (next === difficulty) return;
      setChangingDifficulty(true);
      try {
        await setDifficulty(next);
      } finally {
        setChangingDifficulty(false);
      }
    },
    [difficulty, setDifficulty],
  );

  const status = daily?.gameSession?.status;
  const question = daily?.challenge.question;
  const otherTopics = topics.filter((topic) => topic.id !== daily?.topic.id);

  return (
    <div className="stage flex min-h-dvh flex-col text-text">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-5.5">
        <div className="flex items-center justify-between">
          <p className="font-semibold">{streak > 0 ? `${streak}-day streak` : ""}</p>
          <Header showProfile showLogo={false} />
        </div>

        <main className="flex min-h-[34rem] flex-1 flex-col items-center justify-between gap-7 pb-9 text-center">
          <Logo className="w-full max-w-78" />

          {failed ? (
            <div className="flex flex-col items-center gap-4">
              <h1 className="font-display text-3xl">Today's riddle didn't load</h1>
              <button type="button" onClick={() => setAttempt((n) => n + 1)} className="btn-chunky h-13 px-7 text-xl">
                Try again
              </button>
            </div>
          ) : (
            <h1 className={`font-display text-balance ${RIDDLE_CLASS[riddleSize(question ?? "")]}`}>
              {question ?? "Finding today's riddle…"}
            </h1>
          )}

          {daily && (
            <LetterBalls
              letters={Array.from({ length: daily.challenge.answerLength }, () => null)}
              colourful
              bounce
              label={`The answer has ${daily.challenge.answerLength} letters`}
            />
          )}

          <div className="flex w-full max-w-md flex-col items-center gap-4">
            <DifficultyPicker value={difficulty} onChange={handleDifficulty} disabled={changingDifficulty} />
            <button
              type="button"
              disabled={!daily}
              onClick={() => navigate("/play/daily")}
              className="btn-chunky h-16 w-full text-[1.65rem]"
            >
              {status ? PLAY_LABEL[status] : "Start guessing"}
            </button>
            <p className="min-h-6 font-semibold">
              {daily && status === "WON" && `Solved today: ${daily.topic.shortName}`}
              {daily && status === "LOST" && `Played today: ${daily.topic.shortName}`}
              {daily && status !== "WON" && status !== "LOST" && `Today's topic: ${daily.topic.name}`}
            </p>
          </div>
        </main>
      </div>

      {daily && otherTopics.length > 0 && (
        <section className="rounded-t-[2.125rem] bg-bg">
          <div className="mx-auto w-full max-w-xl px-5.5 pt-7 pb-10">
            <h2 className="font-display text-2xl">More riddles today</h2>
            <p className="mt-1 mb-4 text-text-dim">One for every other topic. These don't change your streak.</p>
            <div className="grid grid-cols-1 gap-2.5 min-[26rem]:grid-cols-2">
              {otherTopics.map((topic) => (
                <TopicChip
                  key={topic.id}
                  topic={topic}
                  completed={daily.completedTopicIds.includes(topic.id)}
                  onClick={() => navigate(`/play/practice/${topic.id}`)}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
