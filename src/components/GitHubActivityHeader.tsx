import React from "react";

interface GitHubActivityHeaderProps {
  username: string;
  isLoading: boolean;
  onRefresh: () => void;
}

export const GitHubActivityHeader: React.FC<GitHubActivityHeaderProps> = ({
  username,
  isLoading,
  onRefresh,
}) => {
  return (
    <div className="gh-card-header">
      <div className="gh-title-group">
        <div className="gh-eyebrow">
          <span className="gh-live-dot" aria-hidden="true" />
          <span>Live GitHub Activity &middot; Last 3 Months</span>
        </div>
        <h3 className="gh-card-title">
          <a
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="gh-handle-link"
          >
            @{username}
          </a>{" "}
          Contribution Graph
        </h3>
      </div>

      <div className="gh-header-actions">
        <button
          type="button"
          className={`gh-refresh-btn ${isLoading ? "is-spinning" : ""}`}
          onClick={onRefresh}
          disabled={isLoading}
          aria-label="Refresh live GitHub contributions"
          title="Refresh contributions"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            width="14"
            height="14"
            aria-hidden="true"
          >
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          <span>Refresh</span>
        </button>

        <a
          href={`https://github.com/${username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="gh-profile-link"
        >
          <span>GitHub</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            width="13"
            height="13"
            aria-hidden="true"
          >
            <path d="M7 17L17 7M7 7h10v10" />
          </svg>
        </a>
      </div>
    </div>
  );
};
