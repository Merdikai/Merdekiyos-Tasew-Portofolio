import type { ContributionDay, ContributionStats } from "../types/github";

/** Computes 3-month totals, active day count, current streak, and peak day. */
export function computeContributionStats(days: ContributionDay[]): ContributionStats {
  if (days.length === 0) {
    return {
      total: 0,
      activeDays: 0,
      currentStreak: 0,
      peakDayCount: 0,
      peakDayDate: null,
    };
  }

  let total = 0;
  let activeDays = 0;
  let peakDayCount = 0;
  let peakDayDate: string | null = null;

  for (const day of days) {
    total += day.count;
    if (day.count > 0) activeDays += 1;
    if (day.count > peakDayCount) {
      peakDayCount = day.count;
      peakDayDate = day.date;
    }
  }

  // Count consecutive active days backwards from today (allow today=0 if yesterday was active)
  let currentStreak = 0;
  let idx = days.length - 1;
  if (days[idx]?.count === 0) {
    idx -= 1;
  }
  while (idx >= 0 && days[idx].count > 0) {
    currentStreak += 1;
    idx -= 1;
  }

  return {
    total,
    activeDays,
    currentStreak,
    peakDayCount,
    peakDayDate,
  };
}
