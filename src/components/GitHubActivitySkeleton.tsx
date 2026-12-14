import React from "react";

export const GitHubActivitySkeleton: React.FC = () => {
  return (
    <div className="gh-skeleton-wrap" role="status" aria-label="Loading live GitHub contributions">
      <div className="gh-skeleton-grid" aria-hidden="true">
        {Array.from({ length: 13 }).map((_, wIdx) => (
          <div key={wIdx} className="gh-skeleton-col">
            {Array.from({ length: 7 }).map((__, dIdx) => (
              <span key={dIdx} className="gh-skeleton-cell" />
            ))}
          </div>
        ))}
      </div>
      <span className="gh-sr-only">Loading GitHub activity...</span>
    </div>
  );
};
