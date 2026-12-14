import type { ContributionDay, ContributionWeek, MonthMarker } from "../types/github";

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Groups chronological daily contributions into 7-row Sun-Sat week columns + month labels. */
export function buildContributionMatrix(days: ContributionDay[]): {
  weeks: ContributionWeek[];
  months: MonthMarker[];
} {
  if (days.length === 0) {
    return { weeks: [], months: [] };
  }

  const weeks: ContributionWeek[] = [];
  const months: MonthMarker[] = [];

  const firstParts = days[0].date.split("-").map(Number);
  const firstDow = new Date(Date.UTC(firstParts[0], firstParts[1] - 1, firstParts[2])).getUTCDay();

  let currentWeek: (ContributionDay | null)[] = Array(firstDow).fill(null);

  for (const day of days) {
    if (currentWeek.length === 7) {
      weeks.push({ weekIndex: weeks.length, days: currentWeek });
      currentWeek = [];
    }
    currentWeek.push(day);
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push({ weekIndex: weeks.length, days: currentWeek });
  }

  let lastMonth = -1;
  weeks.forEach((week, weekIndex) => {
    const firstRealDay = week.days.find((d): d is ContributionDay => d !== null);
    if (!firstRealDay) return;
    const monthNum = Number(firstRealDay.date.slice(5, 7));
    if (monthNum !== lastMonth) {
      const prevMarker = months[months.length - 1];
      // Prevent cramped overlapping month headers on partial edge weeks
      if (!prevMarker || weekIndex - prevMarker.weekIndex >= 2) {
        months.push({
          label: SHORT_MONTHS[monthNum - 1] ?? "",
          weekIndex,
        });
      }
      lastMonth = monthNum;
    }
  });

  return { weeks, months };
}
