import React from "react";
import "./TechSphere3D.css";

export interface SkillMetric {
  category: string;
  percentage: number;
  color?: string;
}

interface TechSphere3DProps {
  accentColor?: string;
  lowPower?: boolean;
  skills?: SkillMetric[];
  animateSkills?: boolean;
}

const TECH_COLUMNS = [
  {
    title: "Frontend Engineering",
    items: [
      { id: "react", label: "React" },
      { id: "ts", label: "TypeScript" },
      { id: "angular", label: "Angular" },
      { id: "next", label: "Next.js" },
      { id: "vite", label: "Vite" },
      { id: "tailwind", label: "Tailwind CSS" },
    ],
  },
  {
    title: "Backend & Systems",
    items: [
      { id: "node", label: "Node.js" },
      { id: "csharp", label: "C#" },
      { id: "dotnet", label: ".NET Core" },
      { id: "pg", label: "PostgreSQL" },
      { id: "supabase", label: "Supabase" },
      { id: "php", label: "PHP / MySQL" },
      { id: "rest", label: "REST APIs" },
    ],
  },
  {
    title: "Mobile Application Development",
    items: [
      { id: "flutter", label: "Flutter" },
      { id: "android", label: "Android" },
      { id: "mobileui", label: "Mobile UI" },
      { id: "sync", label: "Offline Sync" },
    ],
  },
  {
    title: "Cloud & DevOps",
    items: [
      { id: "git", label: "Git" },
      { id: "actions", label: "GitHub Actions" },
      { id: "aws", label: "AWS" },
      { id: "vercel", label: "Vercel" },
      { id: "cloud", label: "Supabase Cloud" },
    ],
  },
];

const renderTechIcon = (id: string) => {
  switch (id) {
    case "react":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#38bdf8" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="2.2" fill="#38bdf8" />
          <ellipse cx="12" cy="12" rx="10" ry="4" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
        </svg>
      );
    case "ts":
      return <span className="ts-badge" style={{ background: "#2563eb" }}>TS</span>;
    case "angular":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
          <path d="M12 2L3 5.5L4.4 17.2L12 22L19.6 17.2L21 5.5L12 2Z" fill="#e11d48" />
          <path d="M12 5.2L7.2 16.5H9.1L10.1 14H13.9L14.9 16.5H16.8L12 5.2ZM10.8 12.2L12 9.1L13.2 12.2H10.8Z" fill="#fff" />
        </svg>
      );
    case "next":
      return <span className="ts-badge" style={{ background: "#0f172a", border: "1px solid #64748b" }}>N</span>;
    case "vite":
      return (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="#a855f7" aria-hidden="true">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case "tailwind":
      return <span className="ts-badge" style={{ background: "#0284c7" }}>TW</span>;
    case "node":
      return <span className="ts-badge" style={{ background: "#059669" }}>JS</span>;
    case "csharp":
      return <span className="ts-badge" style={{ background: "#7c3aed" }}>C#</span>;
    case "dotnet":
      return <span className="ts-badge" style={{ background: "#4f46e5" }}>.NET</span>;
    case "pg":
      return (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#60a5fa" strokeWidth="1.9" aria-hidden="true">
          <ellipse cx="12" cy="6" rx="7" ry="3" />
          <path d="M5 6v6c0 1.66 3.13 3 7 3s7-1.34 7-3V6" />
          <path d="M5 12v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6" />
        </svg>
      );
    case "supabase":
      return (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="#10b981" aria-hidden="true">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case "php":
      return <span className="ts-badge" style={{ background: "#6366f1" }}>PHP</span>;
    case "rest":
      return <span className="ts-badge" style={{ background: "#0284c7" }}>API</span>;
    case "flutter":
      return (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="#38bdf8" aria-hidden="true">
          <path d="M14.3 2L4 12.3l3.2 3.2L20.7 2h-6.4zm0 9.6L8.8 17l3.2 3.2 2.3 2.3h6.4l-5.5-5.5 5.5-5.4h-6.4z" />
        </svg>
      );
    case "android":
      return <span className="ts-badge" style={{ background: "#16a34a" }}>AND</span>;
    case "mobileui":
      return <span className="ts-badge" style={{ background: "#0d9488" }}>UI</span>;
    case "sync":
      return <span className="ts-badge" style={{ background: "#0891b2" }}>DB</span>;
    case "git":
      return <span className="ts-badge" style={{ background: "#ea580c" }}>GIT</span>;
    case "actions":
      return <span className="ts-badge" style={{ background: "#2563eb" }}>CI</span>;
    case "aws":
      return <span className="ts-badge" style={{ background: "#d97706" }}>AWS</span>;
    case "vercel":
      return <span className="ts-badge" style={{ background: "#020617", border: "1px solid #94a3b8" }}>▲</span>;
    case "cloud":
      return <span className="ts-badge" style={{ background: "#059669" }}>SB</span>;
    default:
      return null;
  }
};

export const TechSphere3D: React.FC<TechSphere3DProps> = ({
  skills = [],
  animateSkills = true,
}) => {
  return (
    <div className="stack-columns-4">
      {TECH_COLUMNS.map((col, i) => {
        const matchedSkill = skills.find(
          (s) => s.category.toLowerCase() === col.title.toLowerCase()
        );
        const pct = matchedSkill?.percentage;

        return (
          <div key={col.title} className="stack-column-card">
            <div className="stack-col-header">
              <div className="stack-col-title-row">
                <h3 className="stack-col-title">{col.title}</h3>
                {typeof pct === "number" && (
                  <span className="stack-col-pct">{pct}%</span>
                )}
              </div>
              {typeof pct === "number" && (
                <div
                  className="stack-meter-track"
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${col.title} proficiency`}
                >
                  <div
                    className="stack-meter-fill"
                    style={{
                      width: animateSkills ? `${pct}%` : "0%",
                      transitionDelay: `${i * 0.12}s`,
                    }}
                  />
                </div>
              )}
            </div>

            <div className="stack-pills-list">
              {col.items.map((item) => (
                <div key={item.id} className="stack-tech-pill">
                  <span className="stack-pill-icon">{renderTechIcon(item.id)}</span>
                  <span className="stack-pill-label">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TechSphere3D;
