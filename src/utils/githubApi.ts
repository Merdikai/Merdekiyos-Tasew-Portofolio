import type { ContributionDay, ContributionLevel } from "../types/github";
import { getThreeMonthWindow } from "./githubContrib";
import { readCachedContributions, writeCachedContributions } from "./githubCache";

interface RawApiDay {
  date: string;
  count: number;
  level?: number;
}

interface RawApiResponse {
  contributions?: RawApiDay[];
}

export interface FetchContributionsResult {
  days: ContributionDay[];
  fromCache: boolean;
}

const clampLevel = (lvl: number | undefined, count: number): ContributionLevel => {
  if (typeof lvl === "number" && lvl >= 0 && lvl <= 4) {
    return lvl as ContributionLevel;
  }
  if (count <= 0) return 0;
  if (count >= 10) return 4;
  if (count >= 6) return 3;
  if (count >= 3) return 2;
  return 1;
};

/** Fetches the last 3 months of live GitHub contributions for `username`. */
export async function fetchLiveGitHubContributions(
  username: string,
  options: { signal?: AbortSignal; forceRefresh?: boolean } = {}
): Promise<FetchContributionsResult> {
  const { signal, forceRefresh = false } = options;

  if (!forceRefresh) {
    const cached = readCachedContributions(username);
    if (cached && cached.length > 0) {
      return { days: cached, fromCache: true };
    }
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8000);
  const onExternalAbort = () => controller.abort();
  signal?.addEventListener("abort", onExternalAbort);

  try {
    const url = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      throw new Error(`GitHub activity request failed (${res.status})`);
    }

    const json = (await res.json()) as RawApiResponse;
    const allDays = Array.isArray(json.contributions) ? json.contributions : [];
    const { startIso, endIso } = getThreeMonthWindow();

    const filtered: ContributionDay[] = allDays
      .filter((d) => d.date >= startIso && d.date <= endIso)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({
        date: d.date,
        count: Math.max(0, Number(d.count) || 0),
        level: clampLevel(d.level, Number(d.count) || 0),
      }));

    if (filtered.length === 0) {
      throw new Error("No contribution days returned in 3-month window");
    }

    writeCachedContributions(username, filtered);
    return { days: filtered, fromCache: false };
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener("abort", onExternalAbort);
  }
}
