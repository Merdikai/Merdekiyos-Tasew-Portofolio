import React, { useEffect, useState, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ThreeBackground from "../components/ThreeBackground";
import TiltCard from "../components/TiltCard";
import TerminalDrawer from "../components/TerminalDrawer";
import ProjectModal, { type ProjectDetail } from "../components/ProjectModal";
import { ReviewModal, type ClientReviewSubmission } from "../components/ReviewModal";
import ContactForm from "../components/ContactForm";
import HoloPortraitFrame from "../components/HoloPortraitFrame";
import EarthGlobeCanvas from "../components/EarthGlobeCanvas";
import TechSphere3D from "../components/TechSphere3D";
import ServiceIso3D from "../components/ServiceIso3D";
import ExperienceChip3D from "../components/ExperienceChip3D";
import { toggleThemeMode, getSavedMode, type ThemeMode } from "../utils/theme";
import { sounds } from "../utils/soundEffects";
import {
  projectsData,
  certificates,
  additionalCodingCertificates,
  externalNonCodingCertificates,
  experiences,
  educationData,
  servicesData,
  skills,
  initialTestimonials,
  contactItems,
  type Testimonial,
} from "../data/portfolioData";
import "./Portfolio.css";
import "../videoMatch.css";

const getAccentHex = (): string => {
  if (typeof window === "undefined") return "#67e8f9";
  return getComputedStyle(document.documentElement).getPropertyValue("--gold").trim() || "#67e8f9";
};

const renderCertBadge = (idx: number) => {
  if (idx === 0) {
    return (
      <svg viewBox="0 0 48 48" width="44" height="44" className="cert-3d-badge">
        <defs>
          <linearGradient id="cBlue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>
        <path d="M16 28L12 44L24 38L36 44L32 28" fill="#1d4ed8" opacity="0.85" />
        <circle cx="24" cy="20" r="14" fill="url(#cBlue)" stroke="#dbeafe" strokeWidth="1.5" />
        <path d="M18 20.5L22 24.5L30.5 16" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (idx === 1) {
    return (
      <svg viewBox="0 0 48 48" width="44" height="44" className="cert-3d-badge">
        <defs>
          <linearGradient id="cIndigo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a5b4fc" />
            <stop offset="100%" stopColor="#4338ca" />
          </linearGradient>
        </defs>
        <path d="M24 4L8 10.5V22.5C8 33 14.8 41.2 24 44.5C33.2 41.2 40 33 40 22.5V10.5L24 4Z" fill="url(#cIndigo)" stroke="#e0e7ff" strokeWidth="1.5" />
        <path d="M17.5 23.5L21.8 27.8L31 18.5" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" className="cert-3d-badge">
      <defs>
        <linearGradient id="cGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <path d="M24 5L9 11V23C9 33 15.5 40.8 24 44C32.5 40.8 39 33 39 23V11L24 5Z" fill="url(#cGold)" stroke="#fef3c7" strokeWidth="1.5" />
      <rect x="17" y="17" width="14" height="11" rx="2" fill="#ffffff" opacity="0.92" />
      <line x1="20" y1="21" x2="28" y2="21" stroke="#b45309" strokeWidth="2" />
      <line x1="20" y1="24.5" x2="26" y2="24.5" stroke="#b45309" strokeWidth="2" />
    </svg>
  );
};

const Portfolio: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [animateSkills, setAnimateSkills] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectDetail | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [accentColor, setAccentColor] = useState<string>(getAccentHex);
  const [currentMode, setCurrentMode] = useState<ThemeMode>(getSavedMode);
  const [isLowPower] = useState<boolean>(() => {
    try {
      return localStorage.getItem("merdi_low_power") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onTheme = (e: Event) => {
      setAccentColor(getAccentHex());
      const detail = (e as CustomEvent<{ mode?: ThemeMode }>).detail;
      if (detail?.mode) setCurrentMode(detail.mode);
    };
    window.addEventListener("portfolio-theme-change", onTheme);
    return () => window.removeEventListener("portfolio-theme-change", onTheme);
  }, []);

  const [reviews, setReviews] = useState<Testimonial[]>(() => {
    try {
      const saved = localStorage.getItem("merdekiyos_user_reviews");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const userOnly = parsed.filter(
            (r: Testimonial) =>
              r.name !== "Dr. Dawit Haile" &&
              r.name !== "Michael Tadesse" &&
              r.name !== "Dr. Almaz Kebede" &&
              !r.name?.toLowerCase().includes("almaz") &&
              r.id !== "rev-3" &&
              r.id !== "rev-4" &&
              r.id !== "rev-1" &&
              r.id !== "rev-2"
          );
          return [...userOnly, ...initialTestimonials];
        }
      }
    } catch {
      // ignore
    }
    return initialTestimonials;
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("merdekiyos_user_reviews");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter(
            (r: ClientReviewSubmission) =>
              r.name !== "Dr. Dawit Haile" &&
              r.name !== "Michael Tadesse" &&
              r.name !== "Dr. Almaz Kebede" &&
              !r.name?.toLowerCase().includes("almaz") &&
              r.id !== "rev-3" &&
              r.id !== "rev-4"
          );
          if (cleaned.length !== parsed.length) {
            localStorage.setItem("merdekiyos_user_reviews", JSON.stringify(cleaned));
          }
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const handleNewReview = (newReview: ClientReviewSubmission) => {
    setReviews([newReview, ...reviews]);
    try {
      const savedRaw = localStorage.getItem("merdekiyos_user_reviews");
      const userSaved = savedRaw ? JSON.parse(savedRaw) : [];
      localStorage.setItem("merdekiyos_user_reviews", JSON.stringify([newReview, ...userSaved]));
    } catch {
      // ignore
    }
  };

  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [hoveredPhotoProject, setHoveredPhotoProject] = useState<string | null>(null);
  const [activeGalleryModal, setActiveGalleryModal] = useState<{ project: ProjectDetail } | null>(null);
  const [activeLightbox, setActiveLightbox] = useState<{ images: string[]; index: number; title: string } | null>(null);

  useEffect(() => {
    document.body.style.overflow = activeGalleryModal ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeGalleryModal]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (activeLightbox) setActiveLightbox(null);
        else if (activeGalleryModal) setActiveGalleryModal(null);
      } else if (activeLightbox) {
        if (e.key === "ArrowRight") {
          setActiveLightbox((prev) =>
            prev ? { ...prev, index: (prev.index + 1) % prev.images.length } : null
          );
        } else if (e.key === "ArrowLeft") {
          setActiveLightbox((prev) =>
            prev ? { ...prev, index: (prev.index - 1 + prev.images.length) % prev.images.length } : null
          );
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeLightbox, activeGalleryModal]);

  const availableProjectTitles = useMemo(() => projectsData.map((p) => p.title), []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("in-view");
        }),
      { threshold: 0.08 }
    );
    const elements = document.querySelectorAll(".reveal");
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const skillsEl = document.getElementById("skills");
    if (!skillsEl) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setAnimateSkills(true);
      },
      { threshold: 0.2 }
    );
    obs.observe(skillsEl);
    return () => obs.disconnect();
  }, []);

  const handleCopy = (text: string, key: string) => {
    sounds.playClick();
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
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

  const filteredProjects = useMemo(() => {
    return projectsData.filter((proj) => {
      const matchesCategory = activeCategory === "All" || proj.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        proj.title.toLowerCase().includes(q) ||
        proj.description.toLowerCase().includes(q) ||
        proj.technologies.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="portfolio">
      {/* ── Three.js / React Three Fiber 3D Interactive WebGL Engine Background ── */}
      <ThreeBackground initialMode="nebula" showControls={true} />

      {/* ── Minimalist Video-Matched Header ── */}
      <Header logoText="MT" onOpenTerminal={() => setIsTerminalOpen(true)} />

      <main className="main-content">
        {/* ── HERO SECTION (frame_01.jpg) ── */}
        <section id="home" className="hero-section reveal in-view">
          <div className="hero-split-grid">
            <motion.div
              className="hero-inner"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="hero-eyebrow-pill">FULL-STACK ARCHITECT · PORTFOLIO</div>

              <h1 className="hero-name">
                Merdekiyos<br />
                <span className="hero-name-em">Tasew</span>
              </h1>

              <div className="hero-subtitle-row">
                <span className="hero-subtitle">Full-Stack &amp; Software Engineer</span>
              </div>

              <div className="hero-badge">
                <span className="hero-badge-dot" />
                <span>Available for High-Impact Roles</span>
              </div>

              <div className="hero-stats">
                <div className="hero-stat-box">
                  <span className="hero-stat-num">1</span>
                  <span className="hero-stat-label">Year Exp.</span>
                </div>
                <div className="hero-stat-box">
                  <span className="hero-stat-num">5+</span>
                  <span className="hero-stat-label">Production Apps</span>
                </div>
                <div className="hero-stat-box">
                  <span className="hero-stat-num">5+</span>
                  <span className="hero-stat-label">Certifications</span>
                </div>
              </div>

              <p className="hero-description">
                Architecting secure, scalable full-stack web applications, SaaS platforms, and
                resilient backend architectures with modern technologies.
              </p>

              <div className="hero-actions">
                <a
                  href="#projects"
                  className="hero-btn-primary"
                  onClick={(e) => {
                    sounds.playClick();
                    e.preventDefault();
                    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <span>Explore Projects</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="hero-btn-outline"
                >
                  <span>Get In Touch</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCV}
                  className="hero-btn-outline"
                >
                  <span>Download CV</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setIsTerminalOpen(true);
                  }}
                  className="hero-btn-terminal"
                  title="Open Interactive Shell"
                >
                  <span>&gt;_ Open CLI</span>
                </button>
              </div>
            </motion.div>

            <motion.div
              className="hero-portrait-col"
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <HoloPortraitFrame
                src="/merdi.jpg"
                alt="Merdekiyos Tasew — Full-Stack & Software Engineer"
                size="lg"
              />
            </motion.div>
          </div>
        </section>

        {/* ── PROFILE SECTION ── */}
        <section id="profile" className="section reveal">
          <div className="section-header">
            <span className="section-label">Engineering Philosophy</span>
            <h2 className="section-title">Developer <em>Profile</em></h2>
            <div className="section-rule" />
          </div>

          <TiltCard maxTilt={6} scale={1.008} className="profile-tilt-wrap">
            <div className="profile-glass">
              <span className="profile-quote-mark">"</span>
              <p className="profile-text">
                I am a <strong>Full Stack &amp; Software Engineer</strong> driven by architecting
                bulletproof, scalable web and mobile software. My approach focuses on rigorous
                data security, modular architectures, performance tuning, and delivering
                solutions that solve real-world operational problems.
              </p>
              <div className="profile-tags">
                {[
                  "Security-First Architecture",
                  "SaaS Multi-Tenancy",
                  "Clean Code & SOLID",
                  "API Design & Integration",
                  "Relational & Real-Time Databases",
                ].map((tag) => (
                  <span key={tag} className="profile-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </TiltCard>
        </section>

        {/* ── SERVICES SECTION (Video Frame 00:01–00:02 — [01] Core Services + 3D Iso Pedestals) ── */}
        <section id="services" className="section reveal">
          <div className="section-header-row">
            <div>
              <span className="section-label">Specializations</span>
              <h2 className="section-title">My <em>Services</em></h2>
            </div>
            <span className="section-index-tag">[01] Core Services</span>
          </div>

          <div className="services-grid video-services-4col">
            {servicesData.map((srv, idx) => (
              <TiltCard key={idx} maxTilt={8} scale={1.015} className="service-card-tilt">
                <div className="service-card video-service-card">
                  <div className="service-number">{srv.num}.</div>
                  <h3 className="service-title">{srv.title}</h3>
                  <p className="service-desc">{srv.desc}</p>
                  <div className="service-iso-inline">
                    {idx === 0 && <ServiceIso3D variant="server" accentColor={accentColor} lowPower={isLowPower} />}
                    {idx === 1 && <ServiceIso3D variant="cluster" accentColor={accentColor} lowPower={isLowPower} />}
                    {idx === 2 && <ServiceIso3D variant="shield" accentColor={accentColor} lowPower={isLowPower} />}
                    {idx === 3 && <ServiceIso3D variant="devices" accentColor={accentColor} lowPower={isLowPower} />}
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>
        </section>

        {/* ── TECHNICAL STACK SECTION (Video Frame 00:03) ── */}
        <section id="skills" className="section reveal">
          <div className="section-header-row">
            <div>
              <span className="section-label">Core Capabilities</span>
              <h2 className="section-title">Technical <em>Stack</em></h2>
            </div>
            <span className="section-index-tag">[02] Core Capabilities</span>
          </div>

          <TechSphere3D accentColor={accentColor} lowPower={isLowPower} />

          <div className="skills-grid-4col video-skills-row">
            {skills.map((skill, i) => (
              <div
                key={i}
                className="video-skill-meter"
                style={{ "--skill-color": skill.color } as React.CSSProperties}
              >
                <div className="video-skill-top">
                  <h3 className="video-skill-name">{skill.category}</h3>
                  <span className="video-skill-pct">{skill.percentage}%</span>
                </div>
                <div className="skill-bar-bg">
                  <div
                    className="skill-bar-fill"
                    style={{
                      width: animateSkills ? `${skill.percentage}%` : "0%",
                      background: skill.color,
                      transitionDelay: `${i * 0.12}s`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── SELECTED PROJECTS SECTION (Video Frame 00:04 — Clean 3x2 Showcase Grid) ── */}
        <section id="projects" className="section reveal">
          <div className="section-header-row">
            <div>
              <span className="section-label">Featured Work</span>
              <h2 className="section-title">Selected <em>Projects</em></h2>
            </div>
            <span className="section-index-tag">[03] Featured Work</span>
          </div>

          {/* Filter & Search Bar */}
          <div className="projects-controls video-projects-controls" style={{ marginBottom: 26 }}>
            <div className="project-category-pills">
              {["All", "Full-Stack & SaaS", "Backend & APIs", "Full-Stack"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`category-pill ${activeCategory === cat ? "active" : ""}`}
                  onClick={() => {
                    sounds.playClick();
                    setActiveCategory(cat);
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="project-search-wrap">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                id="project-search"
                name="projectSearch"
                aria-label="Search projects by tech or keyword"
                type="text"
                placeholder="Search tech..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="project-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="video-projects-grid-3x2">
            {filteredProjects.map((proj, i) => {
              const projId = proj.id || `project-${i}`;
              const images = proj.images || [];
              return (
                <TiltCard key={projId} maxTilt={6} scale={1.012} className="project-card-tilt">
                  <div className="project-card v2-project-card">
                    {/* Clean 16:9 Preview Banner */}
                    {images.length > 0 && (
                      <div
                        className="v2-project-thumb"
                        onClick={() => {
                          sounds.playWhoosh();
                          setActiveGalleryModal({ project: proj });
                        }}
                        onMouseEnter={() => setHoveredPhotoProject(projId)}
                        onMouseLeave={() => setHoveredPhotoProject(null)}
                      >
                        <img src={images[0]} alt={`${proj.title} preview`} width="640" height="360" loading="lazy" />
                        <div className="v2-project-thumb-badges">
                          {proj.featured && <span className="v2-thumb-pill">Featured</span>}
                          <span className="v2-thumb-pill">Photos ({images.length})</span>
                        </div>
                        {hoveredPhotoProject === projId && (
                          <div className="v2-thumb-hover-hint">Click to View Gallery</div>
                        )}
                      </div>
                    )}

                    <div className="v2-project-body">
                      <h3 className="v2-project-title">{proj.title}</h3>
                      <p className="v2-project-desc">{proj.description}</p>

                      <div className="v2-project-tech-row">
                        {proj.technologies.slice(0, 4).map((tech, j) => (
                          <span key={j} className="v2-tech-pill">{tech}</span>
                        ))}
                        {proj.technologies.length > 4 && (
                          <span className="v2-tech-pill muted">+{proj.technologies.length - 4}</span>
                        )}
                      </div>

                      <div className="v2-project-actions">
                        {proj.liveUrl ? (
                          <a
                            href={proj.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="v2-btn-live"
                            onClick={() => sounds.playClick()}
                          >
                            Live Demo
                          </a>
                        ) : (
                          <button
                            type="button"
                            className="v2-btn-live"
                            onClick={() => {
                              sounds.playClick();
                              setSelectedProject(proj);
                            }}
                          >
                            Inspect Specs
                          </button>
                        )}
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="v2-btn-code"
                          onClick={() => sounds.playClick()}
                        >
                          View Code
                        </a>
                        {proj.liveUrl && (
                          <button
                            type="button"
                            className="v2-btn-specs"
                            onClick={() => {
                              sounds.playClick();
                              setSelectedProject(proj);
                            }}
                            title="Inspect Architecture Specs"
                          >
                            Specs
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </section>

        {/* ── PROFESSIONAL EXPERIENCE (Video Frame 00:05 — Vertical Spine + 3D Cyber Chip) ── */}
        <section id="experience" className="section reveal">
          <div className="section-header-row">
            <div>
              <span className="section-label">Track Record</span>
              <h2 className="section-title">Professional <em>Experience</em></h2>
            </div>
            <span className="section-index-tag">[04] Timeline</span>
          </div>

          <div className="video-exp-split">
            <div className="video-exp-timeline">
              {experiences.map((exp, i) => (
                <div key={i} className="video-exp-card">
                  <div className="video-exp-marker">
                    <span className="video-exp-dot" />
                  </div>
                  <div className="video-exp-content">
                    <div className="video-exp-top">
                      <div>
                        <h3 className="video-exp-role">{exp.role}</h3>
                        <p className="video-exp-company">{exp.company} · {exp.location}</p>
                      </div>
                      <span className="video-exp-period">{exp.period}</span>
                    </div>
                    <p className="video-exp-desc">{exp.description}</p>
                    <div className="v2-project-tech-row" style={{ marginBottom: 10 }}>
                      {exp.technologies.slice(0, 5).map((tech, j) => (
                        <span key={j} className="v2-tech-pill">{tech}</span>
                      ))}
                    </div>
                    <ul className="video-exp-bullets">
                      {exp.achievements.slice(0, 2).map((ach, j) => (
                        <li key={j}>{ach}</li>
                      ))}
                    </ul>
                    <div className="video-exp-actions">
                      {exp.demo && (
                        <a
                          href={exp.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="v2-btn-live"
                          onClick={() => sounds.playClick()}
                        >
                          Live Demo
                        </a>
                      )}
                      {exp.github && (
                        <a
                          href={exp.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="v2-btn-code"
                          onClick={() => sounds.playClick()}
                        >
                          View Code
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="video-exp-chip-col">
              <ExperienceChip3D accentColor={accentColor} lowPower={isLowPower} />
            </div>
          </div>
        </section>

        {/* ── TECHNICAL & CODING CERTIFICATIONS (3 Verified + 2 New Bootcamp/Hackathon) ── */}
        <section id="certificates" className="section reveal">
          <div className="section-header-row">
            <div>
              <span className="section-label">Computer Science &amp; Engineering</span>
              <h2 className="section-title">Verified <em>Certifications</em></h2>
            </div>
            <span className="section-index-tag">[05] CS Credentials (5)</span>
          </div>

          {/* Group 1: 3 Core Online Verified Certifications with Real Images */}
          <div className="certs-grid video-certs-grid">
            {certificates.map((cert, i) => (
              <TiltCard key={i} maxTilt={6} scale={1.015} className="cert-card-tilt">
                <div className="cert-card video-cert-card cert-with-image">
                  <div
                    className="cert-thumb-box"
                    onClick={() => {
                      sounds.playClick();
                      setActiveLightbox({
                        images: [cert.image],
                        index: 0,
                        title: `${cert.title} — ${cert.issuer}`,
                      });
                    }}
                    title="Click to inspect full certificate"
                  >
                    <img src={cert.image} alt={cert.title} width="640" height="450" loading="lazy" />
                    <span className="cert-zoom-badge">🔍 View Certificate</span>
                  </div>

                  <div className="video-cert-top">
                    <span className="cert-issuer-pill">{cert.issuer}</span>
                    {renderCertBadge(i)}
                  </div>

                  <h3 className="cert-title">{cert.title}</h3>
                  {cert.description && <p className="cert-desc-text">{cert.description}</p>}

                  <div className="video-cert-foot">
                    <span className="cert-date">{cert.date}</span>
                    <div className="cert-foot-actions">
                      <button
                        type="button"
                        className="cert-preview-btn"
                        onClick={() => {
                          sounds.playClick();
                          setActiveLightbox({
                            images: [cert.image],
                            index: 0,
                            title: `${cert.title} — ${cert.issuer}`,
                          });
                        }}
                      >
                        Image
                      </button>
                      {cert.verificationUrl && (
                        <a
                          href={cert.verificationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="cert-verify-link"
                          onClick={() => sounds.playClick()}
                        >
                          Verify →
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>

          {/* Group 2: Companion Section for the 2 New CS Bootcamp & Hackathon Certificates */}
          <div className="certs-sub-divider">
            <span className="certs-sub-label">Bootcamp &amp; Hackathon Credentials (Addis Ababa University · World Bank · EDI)</span>
          </div>

          <div className="certs-grid certs-grid-2col">
            {additionalCodingCertificates.map((cert, i) => (
              <TiltCard key={i} maxTilt={6} scale={1.015} className="cert-card-tilt">
                <div className="cert-card video-cert-card cert-with-image cert-landscape-card">
                  <div
                    className="cert-thumb-box cert-thumb-tall"
                    onClick={() => {
                      sounds.playClick();
                      setActiveLightbox({
                        images: [cert.image],
                        index: 0,
                        title: `${cert.title} — ${cert.issuer}`,
                      });
                    }}
                    title="Click to inspect full certificate"
                  >
                    <img src={cert.image} alt={cert.title} width="720" height="510" loading="lazy" />
                    <span className="cert-zoom-badge">🔍 View Full Certificate</span>
                  </div>

                  <div className="cert-card-meta-col">
                    <div className="video-cert-top">
                      <span className="cert-issuer-pill">{cert.issuer}</span>
                      {cert.badgeLabel && <span className="cert-tag-chip">{cert.badgeLabel}</span>}
                    </div>
                    <h3 className="cert-title">{cert.title}</h3>
                    {cert.description && <p className="cert-desc-text">{cert.description}</p>}
                    <div className="video-cert-foot">
                      <span className="cert-date">{cert.date}</span>
                      <button
                        type="button"
                        className="cert-verify-link cert-btn-link"
                        onClick={() => {
                          sounds.playClick();
                          setActiveLightbox({
                            images: [cert.image],
                            index: 0,
                            title: `${cert.title} — ${cert.issuer}`,
                          });
                        }}
                      >
                        Inspect Certificate →
                      </button>
                    </div>
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>
        </section>

        {/* ── SEPARATE SECTION: EXTERNAL & NON-CODING CERTIFICATES ── */}
        <section id="external-certificates" className="section reveal">
          <div className="section-header-row">
            <div>
              <span className="section-label">Humanitarian &amp; Ministry Leadership</span>
              <h2 className="section-title">External &amp; Non-Coding <em>Credentials</em></h2>
            </div>
            <span className="section-index-tag">[06] External Certificates (2)</span>
          </div>

          <div className="certs-grid certs-grid-2col">
            {externalNonCodingCertificates.map((cert, i) => (
              <TiltCard key={i} maxTilt={6} scale={1.015} className="cert-card-tilt">
                <div className="cert-card video-cert-card cert-with-image cert-landscape-card">
                  <div
                    className="cert-thumb-box cert-thumb-tall"
                    onClick={() => {
                      sounds.playClick();
                      setActiveLightbox({
                        images: [cert.image],
                        index: 0,
                        title: `${cert.title} — ${cert.issuer}`,
                      });
                    }}
                    title="Click to inspect full certificate"
                  >
                    <img src={cert.image} alt={cert.title} width="720" height="510" loading="lazy" />
                    <span className="cert-zoom-badge">🔍 View Full Certificate</span>
                  </div>

                  <div className="cert-card-meta-col">
                    <div className="video-cert-top">
                      <span className="cert-issuer-pill external-pill">{cert.issuer}</span>
                      {cert.badgeLabel && <span className="cert-tag-chip">{cert.badgeLabel}</span>}
                    </div>
                    <h3 className="cert-title">{cert.title}</h3>
                    {cert.description && <p className="cert-desc-text">{cert.description}</p>}
                    <div className="video-cert-foot">
                      <span className="cert-date">{cert.date}</span>
                      <button
                        type="button"
                        className="cert-verify-link cert-btn-link"
                        onClick={() => {
                          sounds.playClick();
                          setActiveLightbox({
                            images: [cert.image],
                            index: 0,
                            title: `${cert.title} — ${cert.issuer}`,
                          });
                        }}
                      >
                        Inspect Certificate →
                      </button>
                    </div>
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>
        </section>

        {/* ── EDUCATION SECTION ── */}
        <section id="education" className="section reveal">
          <div className="section-header-row">
            <div>
              <span className="section-label">Academic Foundations</span>
              <h2 className="section-title">Academic <em>Education</em></h2>
            </div>
            <span className="section-index-tag">[07] Education</span>
          </div>

          <div className="education-grid">
            {educationData.map((edu, idx) => (
              <TiltCard key={idx} maxTilt={6} scale={1.01} className="education-card-tilt">
                <div className="education-card">
                  <div className="education-icon-box">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="28" height="28">
                      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                      <path d="M6 12v5c0 2 3 3 6 3s6-1 6-3v-5" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="education-degree">{edu.degree}</h3>
                    <p className="education-school">{edu.school}</p>
                    <div className="education-meta">
                      <span>{edu.period}</span>
                      <span>{edu.location}</span>
                    </div>
                    <p className="education-note">{edu.note}</p>
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>
        </section>

        {/* ── VERIFIED REVIEWS SECTION (Video Frame 00:07 — [08] Testimonials) ── */}
        <section id="testimonials" className="section reveal">
          <div className="section-header-row">
            <div>
              <span className="section-label">Verified Proof</span>
              <h2 className="section-title">
                Verified <em>Reviews</em> <span className="reviews-score-cyan">(5.0/5.0)</span>{" "}
                <span className="review-stars-gold">★★★★★</span>
              </h2>
            </div>
            <div className="section-header-right-group">
              <button
                type="button"
                className="btn-leave-review"
                onClick={() => {
                  sounds.playClick();
                  setIsReviewModalOpen(true);
                }}
              >
                <span className="btn-star-icon">★</span> Leave a Review
              </button>
              <span className="section-index-tag">[08] Testimonials</span>
            </div>
          </div>

          <div className="testimonials-grid">
            {reviews.map((t) => (
              <TiltCard key={t.id} maxTilt={6} scale={1.012} className="testimonial-card-tilt">
                <div className="testimonial-card">
                  <div className="testimonial-author" style={{ marginBottom: 14 }}>
                    <div className="author-avatar-wrap">
                      <img
                        src={t.avatar}
                        alt={t.name}
                        className="author-avatar-img"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = "none";
                          const parent = (e.target as HTMLElement).parentElement;
                          if (parent) {
                            parent.classList.add("avatar-fallback");
                            parent.innerText = t.name.charAt(0);
                          }
                        }}
                      />
                      <span className="author-verified-badge" title="Verified Client">✓</span>
                    </div>
                    <div className="author-details">
                      <h4 className="author-name">{t.name}</h4>
                      <div className="testimonial-stars" style={{ margin: "2px 0" }}>
                        {Array.from({ length: t.rating }).map((_, s) => (
                          <span key={s} className="star-icon">★</span>
                        ))}
                        <span className="verified-review-sub">5.0 Verified Review</span>
                      </div>
                      <p className="author-org">{t.role} · {t.organization}</p>
                    </div>
                  </div>

                  <p className="testimonial-content">"{t.content}"</p>

                  {t.verifiedProject && (
                    <div className="testimonial-project-pill" style={{ marginTop: 12 }}>
                      <span className="project-pill-label">Project:</span>
                      <span className="project-pill-title">{t.verifiedProject}</span>
                    </div>
                  )}
                </div>
              </TiltCard>
            ))}
          </div>
        </section>

        {/* ── LET'S CONNECT SECTION (Video Frame 00:08–00:09 — [09] Contact Hub) ── */}
        <section id="contact" className="section reveal">
          <div className="section-header-row">
            <div>
              <span className="section-label">Direct Transmission</span>
              <h2 className="section-title">Let's <em>Connect</em></h2>
            </div>
            <span className="section-index-tag">[09] Let's Connect</span>
          </div>

          <div className="contact-hero-split">
            <EarthGlobeCanvas accentColor={accentColor} lowPower={isLowPower} />
            <div className="video-contact-right">
              <ContactForm />
              <div className="video-hud-quick-bar">
                <button
                  type="button"
                  className="video-hud-pill"
                  onClick={() => {
                    sounds.playClick();
                    setIsTerminalOpen(true);
                  }}
                >
                  <span>&gt;_ Toggle CLI Mode</span>
                </button>
                <button
                  type="button"
                  className="video-hud-pill"
                  onClick={() => {
                    sounds.playClick();
                    const next = toggleThemeMode();
                    setCurrentMode(next);
                  }}
                >
                  <span>{currentMode === "dark" ? "☀ Light Theme" : "🌙 Dark Theme"}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="contact-grid">
            {contactItems.map((item, i) => (
              <div key={i} className="contact-card">
                <div className="contact-card-top">
                  <div
                    className="contact-card-icon"
                    style={{
                      backgroundColor: `${item.color}15`,
                      color: item.color,
                      borderColor: `${item.color}35`,
                    }}
                  >
                    {item.type === "Email" && (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    )}
                    {item.type === "Phone" && (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    )}
                    {item.type === "Telegram" && (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="m22 2-7 20-4-9-9-4Z" />
                        <path d="M22 2 11 13" />
                      </svg>
                    )}
                    {item.type === "Location" && (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    )}
                  </div>
                  <div
                    className="contact-badge-pill"
                    style={{
                      color: item.color,
                      backgroundColor: `${item.color}12`,
                      borderColor: `${item.color}30`,
                    }}
                  >
                    <span className="badge-dot-small" style={{ backgroundColor: item.color }} />
                    <span>{item.tag}</span>
                  </div>
                </div>

                <div className="contact-info">
                  <span className="contact-title">{item.title}</span>
                  <span className="contact-value">{item.value}</span>
                  <p className="contact-desc">{item.subtitle}</p>
                </div>

                <div className="contact-actions">
                  {item.action && item.actionLabel && (
                    <a
                      href={item.action}
                      target={item.type === "Telegram" || item.type === "Location" ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="contact-act-link primary-link"
                      onClick={() => sounds.playClick()}
                    >
                      {item.actionLabel}
                    </a>
                  )}
                  {item.secondaryAction && item.secondaryLabel && (
                    <a
                      href={item.secondaryAction}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-act-link secondary-link"
                      onClick={() => sounds.playClick()}
                    >
                      {item.secondaryLabel}
                    </a>
                  )}
                  {item.type !== "Location" && (
                    <button
                      type="button"
                      className="contact-copy-btn"
                      onClick={() => handleCopy(item.value, item.type)}
                      title={`Copy ${item.type}`}
                    >
                      {copied === item.type ? "✓ Copied" : "Copy"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onSubmitReview={handleNewReview}
        availableProjects={availableProjectTitles}
      />
      <TerminalDrawer isOpen={isTerminalOpen} onClose={() => setIsTerminalOpen(false)} />

      {/* ── GLASS GALLERY POP-UP MODAL ── */}
      {activeGalleryModal && (
        <div
          className="glass-gallery-modal-overlay"
          onClick={() => {
            sounds.playClick();
            setActiveGalleryModal(null);
          }}
        >
          <div className="glass-gallery-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="glass-gallery-header">
              <div className="glass-gallery-title-area">
                <span className="glass-gallery-cat">{activeGalleryModal.project.category}</span>
                <h3 className="glass-gallery-title">{activeGalleryModal.project.title}</h3>
              </div>

              <div className="glass-gallery-actions">
                <span className="glass-gallery-pill">
                  {(activeGalleryModal.project.images || []).length} Full-Res Screenshots
                </span>
                <button
                  type="button"
                  className="glass-gallery-close-btn"
                  onClick={() => {
                    sounds.playClick();
                    setActiveGalleryModal(null);
                  }}
                  aria-label="Close Gallery"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="glass-gallery-jump-strip">
              <span className="glass-jump-label">Quick Jump:</span>
              {activeGalleryModal.project.images?.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="glass-jump-btn"
                  onClick={() => {
                    sounds.playClick();
                    document.getElementById(`screenshot-card-${idx}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  Shot 0{idx + 1}
                </button>
              ))}
            </div>

            <div className="glass-gallery-scroll-feed">
              {activeGalleryModal.project.images && activeGalleryModal.project.images.length > 0 ? (
                activeGalleryModal.project.images.map((imgUrl, idx) => (
                  <div key={idx} id={`screenshot-card-${idx}`} className="glass-screenshot-item">
                    <div className="glass-screenshot-meta">
                      <div className="glass-screenshot-title-group">
                        <span className="glass-screenshot-badge">0{idx + 1}</span>
                        <span className="glass-screenshot-label">
                          {activeGalleryModal.project.title} — Screenshot {idx + 1} of{" "}
                          {activeGalleryModal.project.images!.length}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="glass-screenshot-zoom-btn"
                        onClick={() => {
                          sounds.playClick();
                          setActiveLightbox({
                            images: activeGalleryModal.project.images!,
                            index: idx,
                            title: activeGalleryModal.project.title,
                          });
                        }}
                      >
                        Expand View
                      </button>
                    </div>

                    <div
                      className="glass-screenshot-frame"
                      onClick={() => {
                        sounds.playClick();
                        setActiveLightbox({
                          images: activeGalleryModal.project.images!,
                          index: idx,
                          title: activeGalleryModal.project.title,
                        });
                      }}
                    >
                      <img
                        src={imgUrl}
                        alt={`${activeGalleryModal.project.title} screenshot ${idx + 1}`}
                        loading={idx === 0 ? "eager" : "lazy"}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="glass-gallery-empty-state">
                  <p>No screenshots available for this project yet.</p>
                </div>
              )}
            </div>

            <div className="glass-gallery-footer">
              <div className="glass-footer-links">
                <a
                  href={activeGalleryModal.project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-footer-link"
                >
                  <span>View Source Code</span>
                </a>
                {activeGalleryModal.project.liveUrl && (
                  <a
                    href={activeGalleryModal.project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-footer-link live"
                  >
                    <span>Launch Live Project</span>
                  </a>
                )}
              </div>
              <button
                type="button"
                className="glass-footer-close-btn"
                onClick={() => {
                  sounds.playClick();
                  setActiveGalleryModal(null);
                }}
              >
                Done Viewing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Project Screenshot Lightbox Modal ── */}
      {activeLightbox && (
        <div className="project-lightbox-overlay" onClick={() => setActiveLightbox(null)}>
          <div className="project-lightbox-container" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="project-lightbox-close"
              onClick={() => {
                sounds.playClick();
                setActiveLightbox(null);
              }}
              aria-label="Close Lightbox"
            >
              ✕
            </button>

            <div className="project-lightbox-header">
              <h4>{activeLightbox.title}</h4>
              <span className="lightbox-counter">
                {activeLightbox.index + 1} / {activeLightbox.images.length}
              </span>
            </div>

            <div className="project-lightbox-viewport">
              <img
                src={activeLightbox.images[activeLightbox.index]}
                alt={activeLightbox.title}
                className="project-lightbox-img"
              />

              {activeLightbox.images.length > 1 && (
                <>
                  <button
                    type="button"
                    className="lightbox-arrow-btn prev"
                    onClick={() => {
                      sounds.playClick();
                      setActiveLightbox((prev) =>
                        prev
                          ? { ...prev, index: (prev.index - 1 + prev.images.length) % prev.images.length }
                          : null
                      );
                    }}
                    aria-label="Previous image"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="lightbox-arrow-btn next"
                    onClick={() => {
                      sounds.playClick();
                      setActiveLightbox((prev) =>
                        prev ? { ...prev, index: (prev.index + 1) % prev.images.length } : null
                      );
                    }}
                    aria-label="Next image"
                  >
                    ›
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Portfolio;
