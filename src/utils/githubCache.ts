import type { ContributionDay } from "../types/github";

const CACHE_PREFIX = "merdi_gh_3m_v1_";
const CACHE_TTL_MS = 15 * 60 * 1000;

interface CachedPayload {
  fetchedAt: number;
  days: ContributionDay[];
}

export function readCachedContributions(username: string): ContributionDay[] | null {
  try {
    const raw = sessionStorage.getItem(`${CACHE_PREFIX}${username}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPayload;
    if (!parsed?.fetchedAt || !Array.isArray(parsed.days)) return null;
    if (Date.now() - parsed.fetchedAt > CACHE_TTL_MS) return null;
    return parsed.days;
  } catch {
    return null;
  }
}

export function writeCachedContributions(username: string, days: ContributionDay[]): void {
  try {
    const payload: CachedPayload = { fetchedAt: Date.now(), days };
    sessionStorage.setItem(`${CACHE_PREFIX}${username}`, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}
