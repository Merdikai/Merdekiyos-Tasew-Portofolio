import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import "./Landing.css";
import "../videoMatch.css";
import ThreeBackground from "../components/ThreeBackground";
import TiltCard from "../components/TiltCard";
import TerminalDrawer from "../components/TerminalDrawer";
import ThemeSwitcher from "../components/ThemeSwitcher";
import HoloPortraitFrame from "../components/HoloPortraitFrame";
import { toggleThemeMode, getSavedMode, type ThemeMode } from "../utils/theme";
import { sounds } from "../utils/soundEffects";

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const [isTerminalOpen, setIsTerminalOpen] = useState<boolean>(false);
  const [isSoundOn, setIsSoundOn] = useState<boolean>(sounds.isEnabled());
  const [currentMode, setCurrentMode] = useState<ThemeMode>(getSavedMode);

  useEffect(() => {
    const handleSync = (e: Event) => {
      const customEvent = e as CustomEvent<{ mode?: ThemeMode }>;
      if (customEvent.detail && customEvent.detail.mode) {
        setCurrentMode(customEvent.detail.mode);
      }
    };
    window.addEventListener("portfolio-theme-change", handleSync);
    return () => window.removeEventListener("portfolio-theme-change", handleSync);
  }, []);

  // Animated counters
  const [years, setYears] = useState(0);
  const [projects, setProjects] = useState(0);
  const [certs, setCerts] = useState(0);

  useEffect(() => {
    const duration = 1200;
    const steps = 20;
    const stepTime = duration / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      setYears(Math.min(1, Math.round(progress * 1)));
      setProjects(Math.round(progress * 5));
      setCerts(Math.round(progress * 3));

      if (step >= steps) clearInterval(timer);
    }, stepTime);

    return () => clearInterval(timer);
  }, []);

  const handleDownloadCV = () => {
    sounds.playSuccess();
    const link = document.createElement("a");
    link.href = "/cv.pdf";
    link.download = "Merdekiyos_Tasew_CV.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleNavigatePortfolio = () => {
    sounds.playClick();
    navigate("/portfolio");
  };

  const handleToggleSound = () => {
    const newState = sounds.toggle();
    setIsSoundOn(newState);
  };

  return (
    <div className="landing">
      {/* ── 3D WebGL Engine & Postprocessing Background ── */}
      <ThreeBackground initialMode="nebula" showControls={true} />

      {/* ── Top Bar Controls (Theme Switcher, Audio, Terminal) ── */}
      <header className="landing-topbar">
        <div className="landing-logo">
          <span>MT</span>
          <span className="logo-sparkle">✦</span>
        </div>

        <div className="landing-topbar-actions">
          <button
            className="landing-terminal-trigger"
            onClick={() => {
              sounds.playClick();
              setIsTerminalOpen(true);
            }}
            title="Launch Terminal CLI"
            type="button"
          >
            <span className="term-prompt-cyan">&gt;_</span>
            <span>CLI</span>
          </button>

          <button
            className={`landing-sound-btn ${isSoundOn ? "active" : ""}`}
            onClick={handleToggleSound}
            title={isSoundOn ? "Mute audio" : "Enable futuristic sound effects"}
            type="button"
          >
            <span className="landing-wave wave-1" />
            <span className="landing-wave wave-2" />
            <span className="landing-wave wave-3" />
          </button>

          <button
            className="landing-sound-btn"
            onClick={() => {
              sounds.playClick();
              const newMode = toggleThemeMode();
              setCurrentMode(newMode);
            }}
            title={currentMode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle theme mode"
            type="button"
          >
            {currentMode === "dark" ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          <ThemeSwitcher />
        </div>
      </header>

      {/* ── Main Landing Hero ── */}
      <main className="landing-content">
        <TiltCard maxTilt={5} scale={1.008} className="landing-card-tilt">
          <motion.div
            className="landing-card landing-card-split"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="card-ambient-light" />

            {/* Left Column: Typography, Stats, CTAs */}
            <div className="landing-left">
              <div className="landing-eyebrow">
                <span className="eyebrow-beacon" />
                <span className="eyebrow-text">Available for High-Impact Roles</span>
              </div>

              <h1 className="landing-name">
                Merdekiyos <span className="name-gradient">Tasew</span>
              </h1>

              <p className="landing-title">Full-Stack &amp; Software Engineer</p>

              <div className="landing-divider" />

              <div className="landing-stats">
                <div className="landing-stat">
                  <span className="landing-stat-num">{years}</span>
                  <span className="landing-stat-label">Year Exp.</span>
                </div>
                <div className="landing-stat-sep" />
                <div className="landing-stat">
                  <span className="landing-stat-num">{projects}+</span>
                  <span className="landing-stat-label">Production Apps</span>
                </div>
                <div className="landing-stat-sep" />
                <div className="landing-stat">
                  <span className="landing-stat-num">{certs}+</span>
                  <span className="landing-stat-label">Certifications</span>
                </div>
              </div>

              <p className="landing-bio">
                Architecting secure, scalable full-stack web applications, SaaS platforms, and
                clean APIs. Passionate about software architecture, data integrity, and creating
                measurable real-world impact.
              </p>

              <div className="landing-actions">
                <button
                  className="btn-gold"
                  onClick={handleNavigatePortfolio}
                  onMouseEnter={() => sounds.playHover()}
                  type="button"
                >
                  <span>Explore Portfolio</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="btn-arrow"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </button>

                <button
                  className="btn-ghost"
                  onClick={handleDownloadCV}
                  onMouseEnter={() => sounds.playHover()}
                  type="button"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    style={{ width: 17, height: 17 }}
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                  </svg>
                  <span>Download CV</span>
                </button>

                <button
                  className="btn-ghost"
                  onClick={() => {
                    sounds.playClick();
                    setIsTerminalOpen(true);
                  }}
                  onMouseEnter={() => sounds.playHover()}
                  type="button"
                >
                  <span className="term-prompt-cyan">&gt;_</span>
                  <span>Open CLI</span>
                </button>
              </div>

              <div className="landing-tech-pills">
                <span>React</span>
                <span>TypeScript</span>
                <span>Angular</span>
                <span>Node.js</span>
                <span>C# / .NET Core</span>
                <span>PostgreSQL</span>
                <span>Supabase</span>
              </div>
            </div>

            {/* Right Column: Futuristic 3D Holographic Portrait Frame */}
            <div className="landing-right">
              <HoloPortraitFrame
                src="/merdi.jpg"
                alt="Merdekiyos Tasew"
                size="lg"
                badgeText="ONLINE · ADDIS ABABA, ETHIOPIA"
              />
            </div>
          </motion.div>
        </TiltCard>
      </main>

      {/* ── Interactive CLI Terminal Drawer ── */}
      <TerminalDrawer
        isOpen={isTerminalOpen}
        onClose={() => setIsTerminalOpen(false)}
      />
    </div>
  );
};

export default Landing;
