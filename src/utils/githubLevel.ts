import type { ContributionDay, ContributionLevel } from "../types/github";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Maps a daily commit/contribution count to a 0-4 heatmap intensity bucket. */
export function mapCountToLevel(count: number, peakCount: number): ContributionLevel {
  if (count <= 0) return 0;
  const ceiling = Math.max(peakCount, 4);
  const ratio = count / ceiling;
  if (ratio >= 0.75) return 4;
  if (ratio >= 0.5) return 3;
  if (ratio >= 0.25) return 2;
  return 1;
}

/** Formats an ISO YYYY-MM-DD date string into a readable UTC label (e.g. "Dec 14, 2026"). */
export function formatContributionDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return `${MONTHS[m - 1] ?? ""} ${d}, ${y}`;
}

/** Builds an accessible human-readable tooltip label for a heatmap cell. */
export function formatContributionTooltip(day: ContributionDay): string {
  const dateLabel = formatContributionDate(day.date);
  if (day.count === 0) return `No contributions on ${dateLabel}`;
  if (day.count === 1) return `1 contribution on ${dateLabel}`;
  return `${day.count} contributions on ${dateLabel}`;
}
