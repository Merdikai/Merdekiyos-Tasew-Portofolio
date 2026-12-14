import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { ContributionDay } from "../types/github";
import { fetchLiveGitHubContributions } from "../utils/githubApi";
import { computeContributionStats } from "../utils/githubStats";
import { buildContributionMatrix } from "../utils/githubMatrix";
import { formatContributionDate } from "../utils/githubLevel";
import { GitHubActivityHeader } from "./GitHubActivityHeader";
import { GitHubActivityStats } from "./GitHubActivityStats";
import { GitHubActivityGrid } from "./GitHubActivityGrid";
import { GitHubActivityLegend } from "./GitHubActivityLegend";
import { GitHubActivitySkeleton } from "./GitHubActivitySkeleton";
import { GitHubActivityError } from "./GitHubActivityError";
import "./GitHubActivity.css";

interface GitHubActivityProps {
  username?: string;
}

export const GitHubActivity: React.FC<GitHubActivityProps> = ({ username = "Merdikai" }) => {
  const [days, setDays] = useState<ContributionDay[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState<boolean>(false);

  const loadContributions = useCallback(
    async (forceRefresh: boolean, signal?: AbortSignal) => {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const result = await fetchLiveGitHubContributions(username, {
          signal,
          forceRefresh,
        });
        if (!signal?.aborted) {
          setDays(result.days);
          setFromCache(result.fromCache);
        }
      } catch (err) {
        if (signal?.aborted) return;
        const msg =
          err instanceof Error && err.message
            ? err.message
            : "Unable to load live GitHub contributions right now.";
        setErrorMsg(msg);
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [username]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadContributions(false, controller.signal);
    return () => controller.abort();
  }, [loadContributions]);

  const stats = useMemo(() => computeContributionStats(days), [days]);
  const { weeks, months } = useMemo(() => buildContributionMatrix(days), [days]);

  const windowLabel = useMemo(() => {
    if (days.length === 0) return "Rolling 90-day window";
    const start = formatContributionDate(days[0].date);
    const end = formatContributionDate(days[days.length - 1].date);
    return `${start} – ${end}${fromCache ? " · Cached" : " · Live"}`;
  }, [days, fromCache]);

  return (
    <div className="gh-activity-card" aria-label={`Live 3-month GitHub contributions for ${username}`}>
      <GitHubActivityHeader
        username={username}
        isLoading={isLoading}
        onRefresh={() => void loadContributions(true)}
      />

      {!errorMsg && <GitHubActivityStats stats={stats} />}

      {isLoading && days.length === 0 ? (
        <GitHubActivitySkeleton />
      ) : errorMsg ? (
        <GitHubActivityError
          message={errorMsg}
          username={username}
          onRetry={() => void loadContributions(true)}
        />
      ) : (
        <GitHubActivityGrid weeks={weeks} months={months} />
      )}

      <GitHubActivityLegend windowLabel={windowLabel} />
    </div>
  );
};

export default GitHubActivity;
