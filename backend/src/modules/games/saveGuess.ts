import { randomUUID } from "node:crypto";
import type { GuessResult } from "@devle/engine";
import { Prisma, type Difficulty, type GameStatus } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { StreakState } from "../streaks/streak.logic";

interface GuessToSave {
  gameId: string;
  userId: string;
  guess: string;
  result: GuessResult;
  attemptNumber: number;
  status: GameStatus;
  topicId: string;
  difficulty: Difficulty;
  hintsUsed: number;
  /** The player's new streak, only when this guess finishes a daily game. */
  streak: StreakState | null;
}

/**
 * Saves a guess and everything that follows from it (game state, statistics,
 * streak) as one SQL statement. Each trip to the database costs the player
 * waiting time, and the separate upserts this replaces took dozens of them.
 *
 * It is all-or-nothing, and only applies if the game is still waiting for
 * exactly this attempt, so simultaneous guesses can't exceed the limit.
 * Returns null when it didn't apply.
 */
export async function saveGuess(input: GuessToSave): Promise<{ guessId: string } | null> {
  const { gameId, userId, guess, result, attemptNumber, status, topicId, difficulty, hintsUsed, streak } = input;
  const guessId = randomUUID();
  const finished = status !== "PLAYING";
  const won = status === "WON" ? 1 : 0;
  const winningAttempts = won ? attemptNumber : 0;
  const nowUtc = Prisma.sql`(now() AT TIME ZONE 'utc')`;

  const saveStreak = streak
    ? Prisma.sql`, saved_streak AS (
        INSERT INTO "UserStreak" ("userId", "currentStreak", "bestStreak", "lastCompletedDate", "updatedAt")
        SELECT ${userId}::text, ${streak.currentStreak}::int, ${streak.bestStreak}::int,
               ${streak.lastCompletedDateKey}::text::date, ${nowUtc}
        FROM game
        ON CONFLICT ("userId") DO UPDATE SET
          "currentStreak" = EXCLUDED."currentStreak",
          "bestStreak" = EXCLUDED."bestStreak",
          "lastCompletedDate" = EXCLUDED."lastCompletedDate",
          "updatedAt" = EXCLUDED."updatedAt"
      )`
    : Prisma.empty;

  const saveStatistics = finished
    ? Prisma.sql`, totals AS (
        INSERT INTO "UserStatistics" AS t
          ("userId", "gamesPlayed", "gamesWon", "totalAttemptsOnWins", "totalHintsUsed", "updatedAt")
        SELECT ${userId}::text, 1, ${won}::int, ${winningAttempts}::int, ${hintsUsed}::int, ${nowUtc}
        FROM game
        ON CONFLICT ("userId") DO UPDATE SET
          "gamesPlayed" = t."gamesPlayed" + 1,
          "gamesWon" = t."gamesWon" + EXCLUDED."gamesWon",
          "totalAttemptsOnWins" = t."totalAttemptsOnWins" + EXCLUDED."totalAttemptsOnWins",
          "totalHintsUsed" = t."totalHintsUsed" + EXCLUDED."totalHintsUsed",
          "updatedAt" = EXCLUDED."updatedAt"
        RETURNING "userId"
      ), topic_totals AS (
        INSERT INTO "UserTopicStatistic" AS t
          ("id", "userStatisticsId", "topicId", "difficulty",
           "gamesPlayed", "gamesWon", "totalAttemptsOnWins", "totalHintsUsed")
        SELECT ${randomUUID()}::text, totals."userId", ${topicId}::text, ${difficulty}::text::"Difficulty",
               1, ${won}::int, ${winningAttempts}::int, ${hintsUsed}::int
        FROM totals
        ON CONFLICT ("userStatisticsId", "topicId", "difficulty") DO UPDATE SET
          "gamesPlayed" = t."gamesPlayed" + 1,
          "gamesWon" = t."gamesWon" + EXCLUDED."gamesWon",
          "totalAttemptsOnWins" = t."totalAttemptsOnWins" + EXCLUDED."totalAttemptsOnWins",
          "totalHintsUsed" = t."totalHintsUsed" + EXCLUDED."totalHintsUsed"
      )`
    : Prisma.empty;

  const rows = await prisma.$queryRaw<{ id: string }[]>`
    WITH game AS (
      UPDATE "GameSession"
      SET "attempts" = ${attemptNumber}::int,
          "status" = ${status}::text::"GameStatus",
          "completedAt" = CASE WHEN ${finished}::boolean THEN ${nowUtc} END
      WHERE "id" = ${gameId}::text AND "status" = 'PLAYING' AND "attempts" = ${attemptNumber - 1}::int
      RETURNING "id"
    ), saved_guess AS (
      INSERT INTO "Guess" ("id", "gameSessionId", "guess", "result", "attemptNumber", "createdAt")
      SELECT ${guessId}::text, game."id", ${guess}::text, ${JSON.stringify(result)}::text::jsonb, ${attemptNumber}::int, ${nowUtc}
      FROM game
    )${saveStreak}${saveStatistics}
    SELECT "id" FROM game`;

  return rows.length > 0 ? { guessId } : null;
}
