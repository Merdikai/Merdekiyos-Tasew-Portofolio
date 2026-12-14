import React, { useState } from "react";
import type { ContributionDay, ContributionWeek, MonthMarker } from "../types/github";
import { formatContributionTooltip } from "../utils/githubLevel";

interface GitHubActivityGridProps {
  weeks: ContributionWeek[];
  months: MonthMarker[];
}

const WEEKDAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

export const GitHubActivityGrid: React.FC<GitHubActivityGridProps> = ({ weeks, months }) => {
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);

  return (
    <div className="gh-grid-shell">
      <div className="gh-tooltip-bar" aria-live="polite">
        {hoveredDay ? formatContributionTooltip(hoveredDay) : "Hover or focus any day to inspect activity"}
      </div>

      <div className="gh-scroll-area">
        <div className="gh-matrix-layout">
          <div className="gh-weekday-col" aria-hidden="true">
            <span className="gh-month-spacer" />
            {WEEKDAY_LABELS.map((lbl, idx) => (
              <span key={idx} className="gh-weekday-label">
                {lbl}
              </span>
            ))}
          </div>

          <div className="gh-weeks-area">
            <div
              className="gh-months-row"
              style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(13px, 1fr))` }}
              aria-hidden="true"
            >
              {weeks.map((week) => {
                const marker = months.find((m) => m.weekIndex === week.weekIndex);
                return (
                  <span key={week.weekIndex} className="gh-month-cell">
                    {marker ? marker.label : ""}
                  </span>
                );
              })}
            </div>

            <div className="gh-weeks-grid" role="grid" aria-label="3-Month Daily GitHub Contributions">
              {weeks.map((week) => (
                <div key={week.weekIndex} className="gh-week-col" role="row">
                  {week.days.map((day, dIdx) =>
                    day ? (
                      <button
                        key={day.date}
                        type="button"
                        role="gridcell"
                        className={`gh-cell gh-level-${day.level}`}
                        aria-label={formatContributionTooltip(day)}
                        title={formatContributionTooltip(day)}
                        onMouseEnter={() => setHoveredDay(day)}
                        onFocus={() => setHoveredDay(day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        onBlur={() => setHoveredDay(null)}
                      />
                    ) : (
                      <span key={`empty-${week.weekIndex}-${dIdx}`} className="gh-cell gh-cell-empty" aria-hidden="true" />
                    )
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
