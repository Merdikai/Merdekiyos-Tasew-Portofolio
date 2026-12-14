import type { ContributionDay, ContributionLevel } from "../types/github";

/** Computes the [startIso, endIso] 3-month (~90 day) inclusive date window. */
export function getThreeMonthWindow(referenceDate: Date = new Date()): {
  startIso: string;
  endIso: string;
} {
  const end = new Date(
    Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth(), referenceDate.getUTCDate())
  );
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 90);
  return {
    startIso: start.toISOString().slice(0, 10),
    endIso: end.toISOString().slice(0, 10),
  };
}
