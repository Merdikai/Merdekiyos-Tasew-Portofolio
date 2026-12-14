import React from "react";
import type { ContributionLevel } from "../types/github";

interface GitHubActivityLegendProps {
  windowLabel: string;
}

const LEVELS: ContributionLevel[] = [0, 1, 2, 3, 4];

export const GitHubActivityLegend: React.FC<GitHubActivityLegendProps> = ({ windowLabel }) => {
  return (
    <div className="gh-footer-row">
      <span className="gh-window-note">{windowLabel}</span>
      <div className="gh-legend" aria-label="Contribution intensity scale">
        <span className="gh-legend-text">Less</span>
        <div className="gh-legend-swatches">
          {LEVELS.map((lvl) => (
            <span key={lvl} className={`gh-cell gh-level-${lvl} gh-legend-cell`} aria-hidden="true" />
          ))}
        </div>
        <span className="gh-legend-text">More</span>
      </div>
    </div>
  );
};
