import type { DailyPreview, Topic } from "../api/types";

/** Where "Play next riddle" goes: today's riddle first, then any topic not played yet, then home. */
export function nextPlay(daily: DailyPreview, topics: Pick<Topic, "id">[], currentTopicId: string): string {
  const dailyOpen = !daily.gameSession || daily.gameSession.status === "PLAYING";
  if (dailyOpen && daily.topic.id !== currentTopicId) return "/play/daily";

  const played = new Set([...daily.completedTopicIds, daily.topic.id, currentTopicId]);
  const next = topics.find((topic) => !played.has(topic.id));
  return next ? `/play/practice/${next.id}` : "/";
}
