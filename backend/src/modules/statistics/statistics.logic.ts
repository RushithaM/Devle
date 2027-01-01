export interface StatTotals {
  gamesPlayed: number;
  gamesWon: number;
  totalAttemptsOnWins: number;
  totalHintsUsed: number;
}

export function winRate(totals: StatTotals): number {
  if (totals.gamesPlayed === 0) return 0;
  return totals.gamesWon / totals.gamesPlayed;
}

export function averageAttempts(totals: StatTotals): number | null {
  if (totals.gamesWon === 0) return null;
  return totals.totalAttemptsOnWins / totals.gamesWon;
}
