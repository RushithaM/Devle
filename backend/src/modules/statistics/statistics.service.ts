import { prisma } from "../../database/prisma";
import { averageAttempts, winRate } from "./statistics.logic";

export async function getStatisticsSummary(userId: string) {
  const totals = await prisma.userStatistics.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });

  return {
    gamesPlayed: totals.gamesPlayed,
    gamesWon: totals.gamesWon,
    winRate: winRate(totals),
    averageAttempts: averageAttempts(totals),
  };
}
