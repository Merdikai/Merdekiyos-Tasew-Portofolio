import React from "react";

interface GitHubActivityErrorProps {
  message: string;
  username: string;
  onRetry: () => void;
}

export const GitHubActivityError: React.FC<GitHubActivityErrorProps> = ({
  message,
  username,
  onRetry,
}) => {
  return (
    <div className="gh-error-box" role="alert">
      <p className="gh-error-text">{message}</p>
      <div className="gh-error-actions">
        <button type="button" className="gh-retry-btn" onClick={onRetry}>
          Retry Live Fetch
        </button>
        <a
          href={`https://github.com/${username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="gh-error-link"
        >
          Open @{username} on GitHub
        </a>
      </div>
    </div>
  );
};
