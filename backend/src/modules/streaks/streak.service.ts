import type { UserStreak } from "@prisma/client";
import { prisma } from "../../database/prisma";
import { dateKeyUTC } from "../../utils/date";
import { getDisplayStreak, hasCompletedToday, recordCompletion, type StreakState } from "./streak.logic";

type StreakRow = Pick<UserStreak, "currentStreak" | "bestStreak" | "lastCompletedDate">;

function toStreakState(row: StreakRow): StreakState {
  return {
    currentStreak: row.currentStreak,
    bestStreak: row.bestStreak,
    lastCompletedDateKey: row.lastCompletedDate ? dateKeyUTC(row.lastCompletedDate) : null,
  };
}

export async function getStreakSummary(userId: string, now: Date = new Date()) {
  const row = await prisma.userStreak.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
  const state = toStreakState(row);
  return {
    currentStreak: getDisplayStreak(state, now),
    bestStreak: row.bestStreak,
    hasCompletedToday: hasCompletedToday(state, now),
  };
}

/** The streak after finishing today's daily game. Practice games never change it. */
export function nextStreak(row: StreakRow | null, now: Date = new Date()): StreakState {
  return recordCompletion(
    row ? toStreakState(row) : { currentStreak: 0, bestStreak: 0, lastCompletedDateKey: null },
    now,
  );
}
