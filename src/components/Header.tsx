import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Header.css";
import { sounds } from "../utils/soundEffects";
import ThemeSwitcher from "./ThemeSwitcher";
import PortfolioButtonDock from "./PortfolioButtonDock";
import { toggleThemeMode, getSavedMode, type ThemeMode } from "../utils/theme";
import { certificates, externalNonCodingCertificates } from "../data/portfolioData";

interface HeaderProps {
  logoText?: string;
  onOpenTerminal?: () => void;
  onSelectTheme?: (themeId: string) => void;
}

const GithubMiniSvg = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.79-.26.79-.58v-2.23c-3.34.73-4.03-1.42-4.03-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49 1 .11-.78.42-1.31.76-1.6-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.19.69.8.58C20.57 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

const LinkedinMiniSvg = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14" aria-hidden="true">
    <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0h.01z" />
  </svg>
);

const TelegramMiniSvg = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm5.56 8.16l-1.36 5.42c-.17.56-.5.74-.82.76-.7.07-1.23-.46-1.91-.91-1.06-.7-1.66-1.13-2.69-1.81-1.19-.78-.42-1.21.26-1.92.18-.19 3.28-3 3.34-3.26.01-.03.01-.15-.06-.21s-.17-.04-.25-.02c-.11.02-1.78 1.13-5.04 3.33-.48.33-.91.49-1.3.48-.43-.01-1.25-.24-1.86-.44-.75-.25-1.34-.39-1.29-.81.03-.23.34-.46 1.03-.7 4.43-1.93 7.38-3.2 8.86-3.81 3.94-1.64 4.76-1.92 5.3-1.93.12 0 .38.03.55.17.14.12.18.28.2.44.02.16.04.58-.01.9z" />
  </svg>
);

const CvDownloadSvg = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13" aria-hidden="true">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const getEatTimeString = (): string => {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Addis_Ababa",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "--:--";
  }
};

const Header: React.FC<HeaderProps> = ({
  logoText = "MT",
  onOpenTerminal,
  onSelectTheme,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [certsOpen, setCertsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [progress, setProgress] = useState(0);
  const [eatTime, setEatTime] = useState<string>(getEatTimeString);
  const [isSoundOn, setIsSoundOn] = useState(sounds.isEnabled());
  const [currentMode, setCurrentMode] = useState<ThemeMode>(getSavedMode);
  const certsWrapRef = useRef<HTMLLIElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const isCredentialsPage =
    location.pathname === "/credentials" || location.pathname === "/certificates";

  const totalCertCount = certificates.length + externalNonCodingCertificates.length;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setEatTime(getEatTimeString());
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && certsOpen) {
        setCertsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [certsOpen]);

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

  const handleDownloadCV = () => {
    sounds.playSuccess();
    const link = document.createElement("a");
    link.href = "/cv.pdf";
    link.download = "Merdekiyos_Tasew_CV.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    sounds.playClick();
    setIsMenuOpen(false);
    setCertsOpen(false);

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

  // Ordered strictly to match vertical flow:
  // Hero (#home) -> Skills -> Projects -> Experience -> Certificates -> Education -> Services -> Contact
  const navItems = [
    { id: "home", label: "Home" },
    { id: "skills", label: "Skills" },
    { id: "projects", label: "Projects" },
    { id: "experience", label: "Experience" },
    { id: "certificates", label: "Certificates", hasDropdown: true },
    { id: "education", label: "Education" },
    { id: "services", label: "Services" },
    { id: "contact", label: "Contact" },
  ];

  const socialAndUtilityDock = [
    {
      key: "github",
      href: "https://github.com/Merdikai",
      target: "_blank",
      icon: <GithubMiniSvg />,
      title: "GitHub Profile",
      ariaLabel: "GitHub Profile",
      iconOnly: true,
    },
    {
      key: "linkedin",
      href: "https://linkedin.com/in/merdekiyos-tasew",
      target: "_blank",
      icon: <LinkedinMiniSvg />,
      title: "LinkedIn Profile",
      ariaLabel: "LinkedIn Profile",
      iconOnly: true,
    },
    {
      key: "telegram",
      href: "https://t.me/Merdi27",
      target: "_blank",
      icon: <TelegramMiniSvg />,
      title: "Telegram @Merdi27",
      ariaLabel: "Telegram Direct",
      iconOnly: true,
    },
    {
      key: "cv",
      label: "CV",
      icon: <CvDownloadSvg />,
      onClick: handleDownloadCV,
      title: "Download Resume PDF",
      ariaLabel: "Download Resume CV PDF",
      primary: true,
    },
    ...(onOpenTerminal
      ? [
          {
            key: "cli",
            label: ">_ CLI",
            onClick: onOpenTerminal,
            title: "Open Terminal CLI (MERDI-OS)",
            ariaLabel: "Open Terminal CLI",
          },
        ]
      : []),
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
            <span className="nav-logo-emblem" aria-hidden="true">
              <span className="nav-logo-monogram">{logoText}</span>
            </span>
            <span className="nav-logo-wordmark">
              <span className="nav-logo-first">Merdekiyos</span>
              <span className="nav-logo-last-row">
                <span className="nav-logo-last">TASEW</span>
                <span className="nav-logo-dot" aria-hidden="true" />
                <span className="nav-logo-tag">ENG</span>
              </span>
            </span>
          </Link>

          <nav className="site-nav" aria-label="Primary">
            <ul className="nav-menu">
              {navItems.map((item) => {
                const isActive =
                  item.id === "certificates"
                    ? (!isCredentialsPage && activeSection === "certificates") || isCredentialsPage
                    : !isCredentialsPage && activeSection === item.id;

                if (item.hasDropdown) {
                  return (
                    <li
                      key={item.id}
                      ref={certsWrapRef}
                      className={`nav-item nav-has-dropdown ${certsOpen ? "is-open" : ""}`}
                      onPointerEnter={(e) => {
                        if (
                          window.matchMedia?.("(hover: hover)").matches &&
                          e.pointerType !== "touch"
                        ) {
                          setCertsOpen(true);
                        }
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType !== "touch") {
                          setCertsOpen(false);
                        }
                      }}
                      onBlur={(e) => {
                        if (
                          e.relatedTarget &&
                          certsWrapRef.current?.contains(e.relatedTarget as Node)
                        ) {
                          return;
                        }
                        if (!certsWrapRef.current?.matches(":hover")) {
                          setCertsOpen(false);
                        }
                      }}
                    >
                      <div className="nav-dropdown-trigger-group">
                        <a
                          href={`/#${item.id}`}
                          className={`nav-link ${isActive ? "active" : ""}`}
                          aria-current={isActive ? "page" : undefined}
                          onClick={(e) => handleNavClick(e, item.id)}
                        >
                          {item.label}
                        </a>
                        <button
                          type="button"
                          className="nav-dropdown-caret"
                          aria-expanded={certsOpen}
                          aria-controls="nav-certs-dropdown"
                          aria-label="Show All Certificates option"
                          onClick={() => {
                            sounds.playClick();
                            setCertsOpen((prev) => !prev);
                          }}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            width="11"
                            height="11"
                            aria-hidden="true"
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </button>
                      </div>

                      <ul
                        id="nav-certs-dropdown"
                        className={`nav-dropdown-panel ${certsOpen ? "open" : ""}`}
                      >
                        <li>
                          <a
                            href="/#certificates"
                            className="nav-dropdown-item"
                            onClick={(e) => handleNavClick(e, "certificates")}
                          >
                            <span>CS Certificates</span>
                            <span className="nav-dropdown-count">{certificates.length}</span>
                          </a>
                        </li>
                        <li>
                          <Link
                            to="/credentials"
                            className={`nav-dropdown-item ${isCredentialsPage ? "active" : ""}`}
                            aria-current={isCredentialsPage ? "page" : undefined}
                            onClick={() => {
                              sounds.playClick();
                              setCertsOpen(false);
                            }}
                          >
                            <span>All Certificates</span>
                            <span className="nav-dropdown-count">{totalCertCount}</span>
                          </Link>
                        </li>
                      </ul>
                    </li>
                  );
                }

                return (
                  <li key={item.id} className="nav-item">
                    <a
                      href={`/#${item.id}`}
                      className={`nav-link ${item.id === "contact" ? "nav-link--contact" : ""} ${
                        isActive ? "active" : ""
                      }`}
                      aria-current={isActive ? "location" : undefined}
                      onClick={(e) => handleNavClick(e, item.id)}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="nav-extra-actions">
            <div
              className="nav-eat-clock"
              title="East Africa Time (Addis Ababa, EAT)"
              aria-label={`Local time ${eatTime} EAT`}
            >
              <span className="nav-eat-dot" aria-hidden="true" />
              <span className="nav-eat-text">{eatTime} EAT</span>
            </div>

            <div className="header-dock-desktop">
              <PortfolioButtonDock
                items={socialAndUtilityDock}
                variant="header"
                ariaLabel="Social links and portfolio tools"
              />
            </div>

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
                  className={`mobile-nav-link ${
                    !isCredentialsPage && activeSection === item.id ? "active" : ""
                  }`}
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
                All Certificates ({totalCertCount})
              </Link>
            </li>
          </ul>

          <div className="mobile-footer">
            <div className="mobile-social-row">
              <PortfolioButtonDock
                items={[
                  {
                    key: "m-gh",
                    href: "https://github.com/Merdikai",
                    target: "_blank",
                    icon: <GithubMiniSvg />,
                    label: "GitHub",
                  },
                  {
                    key: "m-li",
                    href: "https://linkedin.com/in/merdekiyos-tasew",
                    target: "_blank",
                    icon: <LinkedinMiniSvg />,
                    label: "LinkedIn",
                  },
                  {
                    key: "m-tg",
                    href: "https://t.me/Merdi27",
                    target: "_blank",
                    icon: <TelegramMiniSvg />,
                    label: "Telegram",
                  },
                ]}
                variant="flush"
              />
            </div>

            <div className="mobile-tools-row">
              <button type="button" className="mobile-tool-btn" onClick={handleDownloadCV}>
                <span>Download CV (PDF)</span>
              </button>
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
              <button type="button" className="mobile-tool-btn" onClick={handleSoundToggle}>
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
