import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Header.css";
import { sounds } from "../utils/soundEffects";
import ThemeSwitcher from "./ThemeSwitcher";
import { toggleThemeMode, getSavedMode, type ThemeMode } from "../utils/theme";

interface HeaderProps {
  logoText?: string;
  onOpenTerminal?: () => void;
  onSelectTheme?: (themeId: string) => void;
}

const Header: React.FC<HeaderProps> = ({
  logoText = "MT",
  onOpenTerminal,
  onSelectTheme,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [progress, setProgress] = useState(0);
  const [isSoundOn, setIsSoundOn] = useState(sounds.isEnabled());
  const [currentMode, setCurrentMode] = useState<ThemeMode>(getSavedMode);
  const location = useLocation();
  const navigate = useNavigate();

  const isCredentialsPage =
    location.pathname === "/credentials" || location.pathname === "/certificates";

  useEffect(() => {
    const handleSync = (e: Event) => {
      const customEvent = e as CustomEvent<{ mode?: ThemeMode }>;
      if (customEvent.detail?.mode) {
        setCurrentMode(customEvent.detail.mode);
      }
    };
    window.addEventListener("portfolio-theme-change", handleSync);
    return () => window.removeEventListener("portfolio-theme-change", handleSync);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
      const winScroll = document.documentElement.scrollTop;
      const height =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setProgress(height > 0 ? winScroll / height : 0);

      if (!isCredentialsPage) {
        const sections = document.querySelectorAll("section[id]");
        const scrollPos = window.scrollY + 120;
        sections.forEach((sec) => {
          const top = (sec as HTMLElement).offsetTop;
          const h = (sec as HTMLElement).offsetHeight;
          if (scrollPos >= top && scrollPos < top + h) {
            setActiveSection(sec.getAttribute("id") || "");
          }
        });
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isCredentialsPage]);

  const handleSoundToggle = () => {
    const newState = sounds.toggle();
    setIsSoundOn(newState);
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    sounds.playClick();
    setIsMenuOpen(false);

    if (isCredentialsPage) {
      navigate("/");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return;
    }

    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setActiveSection(id);
  };

  const navItems = [
    { id: "home", label: "Home" },
    { id: "services", label: "Services" },
    { id: "skills", label: "Skills" },
    { id: "projects", label: "Projects" },
    { id: "experience", label: "Experience" },
    { id: "certificates", label: "Certificates" },
    { id: "contact", label: "Contact" },
  ];

  return (
    <>
      <header className={`site-header ${scrolled ? "is-stuck" : ""}`}>
        <div className="scroll-progress" style={{ transform: `scaleX(${progress})` }} />

        <div className="site-header-inner">
          <Link
            to="/"
            className="nav-logo"
            onClick={() => {
              sounds.playClick();
              setIsMenuOpen(false);
            }}
          >
            <span className="nav-logo-mark">{logoText.charAt(0)}</span>
            <span className="nav-logo-stack">
              <span className="nav-logo-top">MERDEKIYOS</span>
              <span className="nav-logo-sub">TASEW</span>
            </span>
          </Link>

          <nav className="site-nav" aria-label="Primary">
            <ul className="nav-menu">
              {navItems.map((item) => {
                const isActive = !isCredentialsPage && activeSection === item.id;
                return (
                  <li key={item.id} className="nav-item">
                    <a
                      href={`/#${item.id}`}
                      className={`nav-link ${isActive ? "active" : ""}`}
                      aria-current={isActive ? "location" : undefined}
                      onClick={(e) => handleNavClick(e, item.id)}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
              <li className="nav-item">
                <Link
                  to="/credentials"
                  className={`nav-link ${isCredentialsPage ? "active" : ""}`}
                  aria-current={isCredentialsPage ? "page" : undefined}
                  onClick={() => sounds.playClick()}
                >
                  All Credentials
                </Link>
              </li>
            </ul>
          </nav>

          <div className="nav-extra-actions">
            {onOpenTerminal && (
              <button
                type="button"
                className="nav-terminal-btn"
                onClick={() => {
                  sounds.playClick();
                  onOpenTerminal();
                }}
                title="Open Terminal CLI"
              >
                <span className="nav-term-prompt">&gt;_</span>
                <span className="nav-term-text">CLI</span>
              </button>
            )}

            <button
              type="button"
              className={`nav-sound-btn ${isSoundOn ? "active" : ""}`}
              onClick={handleSoundToggle}
              title={isSoundOn ? "Mute audio FX" : "Enable audio FX"}
              aria-label="Toggle sound effects"
            >
              <span className="sound-wave sound-wave-1" />
              <span className="sound-wave sound-wave-2" />
              <span className="sound-wave sound-wave-3" />
            </button>

            <button
              type="button"
              className="nav-mode-toggle-btn"
              onClick={() => {
                sounds.playClick();
                const newMode = toggleThemeMode();
                setCurrentMode(newMode);
              }}
              title={currentMode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle color theme"
            >
              {currentMode === "dark" ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15" aria-hidden="true">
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
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15" aria-hidden="true">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>

            <ThemeSwitcher onThemeChange={onSelectTheme} />

            <button
              type="button"
              className={`burger-menu ${isMenuOpen ? "open" : ""}`}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={isMenuOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <div className={`mobile-menu ${isMenuOpen ? "open" : ""}`} aria-hidden={!isMenuOpen}>
        <div className="mobile-menu-content">
          <ul className="mobile-nav-links">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`/#${item.id}`}
                  className={`mobile-nav-link ${!isCredentialsPage && activeSection === item.id ? "active" : ""}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <Link
                to="/credentials"
                className={`mobile-nav-link ${isCredentialsPage ? "active" : ""}`}
                onClick={() => {
                  sounds.playClick();
                  setIsMenuOpen(false);
                }}
              >
                All Credentials (7)
              </Link>
            </li>
          </ul>

          <div className="mobile-footer">
            <div className="mobile-tools-row">
              {onOpenTerminal && (
                <button
                  type="button"
                  className="mobile-tool-btn"
                  onClick={() => {
                    setIsMenuOpen(false);
                    onOpenTerminal();
                  }}
                >
                  <span>&gt;_ Terminal CLI</span>
                </button>
              )}
              <button
                type="button"
                className="mobile-tool-btn"
                onClick={handleSoundToggle}
              >
                <span>{isSoundOn ? "Audio FX: ON" : "Audio FX: OFF"}</span>
              </button>
              <button
                type="button"
                className="mobile-tool-btn"
                onClick={() => {
                  sounds.playClick();
                  const newMode = toggleThemeMode();
                  setCurrentMode(newMode);
                }}
              >
                <span>{currentMode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}</span>
              </button>
            </div>

            <div className="mobile-contact-info">
              <p>merdekiyostasew@gmail.com</p>
              <p>+251 953 913 418</p>
              <p>Addis Ababa, Ethiopia</p>
            </div>
          </div>
        </div>
      </div>

      {isMenuOpen && <div className="menu-overlay" onClick={() => setIsMenuOpen(false)} />}
    </>
  );
};

export default Header;
