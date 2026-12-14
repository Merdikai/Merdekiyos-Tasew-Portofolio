import React from "react";
import type { ContributionStats } from "../types/github";
import { formatContributionDate } from "../utils/githubLevel";

interface GitHubActivityStatsProps {
  stats: ContributionStats;
}

export const GitHubActivityStats: React.FC<GitHubActivityStatsProps> = ({ stats }) => {
  const peakHint = stats.peakDayDate ? formatContributionDate(stats.peakDayDate) : "—";

  return (
    <div className="gh-stats-row" aria-label="3-Month GitHub Statistics">
      <div className="gh-stat-pill">
        <span className="gh-stat-value">{stats.total}</span>
        <span className="gh-stat-label">3-Month Total</span>
      </div>
      <div className="gh-stat-pill">
        <span className="gh-stat-value">{stats.activeDays}</span>
        <span className="gh-stat-label">Active Days</span>
      </div>
      <div className="gh-stat-pill">
        <span className="gh-stat-value">{stats.currentStreak}d</span>
        <span className="gh-stat-label">Current Streak</span>
      </div>
      <div className="gh-stat-pill" title={`Peak day: ${peakHint}`}>
        <span className="gh-stat-value">{stats.peakDayCount}</span>
        <span className="gh-stat-label">Best Day</span>
      </div>
    </div>
  );
};
