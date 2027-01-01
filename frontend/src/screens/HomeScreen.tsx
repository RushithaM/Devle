import { ArrowRight, CircleHelp, Flame } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDailyChallenge } from "../api/challenges";
import type { DailyPreview, Difficulty, GameStatus } from "../api/types";
import { DifficultyPicker } from "../components/DifficultyPicker";
import { Header, StatsLink, ThemeToggle } from "../components/Header";
import { HowToPlay } from "../components/HowToPlay";
import { LetterBalls } from "../components/LetterBalls";
import { Logo } from "../components/Logo";
import { RiddleTags } from "../components/RiddleTags";
import { TopicChip } from "../components/TopicChip";
import { riddleSize } from "../lib/riddleSize";
import { useAppData } from "../state/AppDataContext";

const RIDDLE_CLASS = {
  short: "text-[2rem] leading-[1.14] lg:text-[2.5rem]",
  medium: "text-2xl leading-tight lg:text-3xl",
  long: "text-xl leading-snug lg:text-2xl",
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
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5.5 pb-10 lg:max-w-6xl lg:px-12">
      <Header title={<Logo />}>
        <StatsLink />
        <ThemeToggle />
      </Header>

      <div className="flex flex-1 flex-col gap-10 pt-3 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
        <main className="flex flex-col gap-5 rounded-[1.75rem] border border-border bg-surface p-5 lg:gap-7 lg:p-9">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-extrabold">Today's riddle</h1>
            {streak > 0 && (
              <p className="flex items-center gap-1.5 font-semibold">
                <Flame size={20} aria-hidden className="fill-present" />
                {streak}-day streak
              </p>
            )}
          </div>

          {failed ? (
            <div className="flex min-h-48 flex-col items-center justify-center gap-4 text-center">
              <p className="text-xl font-bold">Today's riddle didn't load</p>
              <button type="button" onClick={() => setAttempt((n) => n + 1)} className="btn btn-outline">
                Try again
              </button>
            </div>
          ) : (
            <>
              {daily && <RiddleTags topic={daily.topic.name} difficulty={daily.difficulty} />}
              <p
                className={`flex min-h-44 items-center rounded-2xl bg-sand p-5 font-extrabold tracking-tight text-balance lg:min-h-56 lg:p-7 ${RIDDLE_CLASS[riddleSize(question ?? "")]}`}
              >
                {question ?? "Finding today's riddle…"}
              </p>
              {daily && (
                <LetterBalls
                  letters={Array.from({ length: daily.challenge.answerLength }, () => null)}
                  label={`The answer has ${daily.challenge.answerLength} letters`}
                />
              )}
            </>
          )}

          <DifficultyPicker value={difficulty} onChange={handleDifficulty} disabled={changingDifficulty} />
          <button
            type="button"
            disabled={!daily}
            onClick={() => navigate("/play/daily")}
            className="btn btn-primary text-lg"
          >
            {status ? PLAY_LABEL[status] : "Start guessing"}
            <ArrowRight size={20} aria-hidden />
          </button>
          <HowToPlay className="-my-2 flex h-11 items-center justify-center gap-2 font-semibold">
            <CircleHelp size={19} aria-hidden />
            How to play
          </HowToPlay>
        </main>

        {daily && otherTopics.length > 0 && (
          <section>
            <h2 className="text-2xl font-extrabold tracking-tight">More riddles today</h2>
            <p className="mt-1 mb-5 text-text-dim">One for every other topic. These don't change your streak.</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {otherTopics.map((topic) => (
                <TopicChip
                  key={topic.id}
                  topic={topic}
                  completed={daily.completedTopicIds.includes(topic.id)}
                  onClick={() => navigate(`/play/practice/${topic.id}`)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
