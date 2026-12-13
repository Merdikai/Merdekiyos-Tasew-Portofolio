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
import PortfolioButton from "../components/PortfolioButton";
import PortfolioButtonDock from "../components/PortfolioButtonDock";
import { toggleThemeMode, getSavedMode, type ThemeMode } from "../utils/theme";
import { sounds } from "../utils/soundEffects";
import {
  projectsData,
  certificates,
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
  if (typeof window === "undefined") return "#4f46e5";
  return getComputedStyle(document.documentElement).getPropertyValue("--gold").trim() || "#4f46e5";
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
      const saved = localStorage.getItem("merdi_low_power");
      if (saved !== null) return saved === "true";
    } catch {
      // ignore
    }
    return true;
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

      {/* ── Sticky Full-Width Navigation ── */}
      <Header logoText="MT" onOpenTerminal={() => setIsTerminalOpen(true)} />

      <main className="main-content">
        {/* ── HERO SECTION ── */}
        <section id="home" className="hero-section hero-editorial reveal in-view">
          <div className="hero-editorial-stage">
            <h1 className="hero-editorial-title" aria-label="Merdekiyos Tasew — Full-Stack & Software Engineer">
              <motion.span
                className="hero-wordmark-first"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                MERDEKIYOS
              </motion.span>
              <motion.span
                className="hero-wordmark-last"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                TASEW
              </motion.span>
            </h1>

            <motion.div
              className="hero-editorial-portrait"
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              <HoloPortraitFrame
                src="/merdi-cutout.png"
                alt="Merdekiyos Tasew — Full-Stack & Software Engineer"
                size="lg"
              />
            </motion.div>
          </div>

          <motion.div
            className="hero-editorial-bottom"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-editorial-left">
              <p className="hero-editorial-bio">
                <strong>Full-Stack &amp; Software Engineer</strong> building secure, maintainable web
                applications, multi-tenant SaaS platforms, and SQL-backed REST APIs that hold up in
                production.
              </p>

              <div className="hero-actions">
                <PortfolioButton
                  variant="12"
                  href="#projects"
                  label="Explore Projects"
                  icon={
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15" aria-hidden="true">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
                  }}
                />

                <PortfolioButton
                  variant="13"
                  label="Get In Touch"
                  onClick={() => {
                    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                  }}
                />

                <PortfolioButtonDock
                  variant="flush"
                  ariaLabel="Quick CV and CLI tools"
                  items={[
                    {
                      key: "hero-cv",
                      label: "Download CV",
                      onClick: handleDownloadCV,
                      title: "Download Resume PDF",
                    },
                    {
                      key: "hero-cli",
                      label: ">_ Open CLI",
                      onClick: () => setIsTerminalOpen(true),
                      title: "Open Interactive Shell",
                    },
                  ]}
                />
              </div>
            </div>

            <dl className="hero-editorial-meta" aria-label="Engineer Summary">
              <div className="hero-meta-row">
                <dt>Status</dt>
                <dd className="hero-meta-status">
                  <span className="hero-badge-dot" aria-hidden="true" />
                  <span>Open to Software Engineering</span>
                </dd>
              </div>
              <div className="hero-meta-row">
                <dt>Based in</dt>
                <dd>Addis Ababa, Ethiopia</dd>
              </div>
              <div className="hero-meta-row">
                <dt>Day to day</dt>
                <dd>React, TypeScript, ASP.NET Core, PostgreSQL</dd>
              </div>
              <div className="hero-meta-row">
                <dt>Track record</dt>
                <dd>2 Years Exp. &middot; 7+ Production Apps &middot; 5+ Certifications</dd>
              </div>
            </dl>
          </motion.div>
        </section>

        {/* ── PROFILE SECTION ── */}
        <section id="profile" className="section reveal">
          <div className="section-header-row clean-header">
            <div>
              <h2 className="section-title">About <em>Me</em></h2>
            </div>
          </div>

          <div className="profile-glass clean-profile-card">
            <p className="profile-text">
              I am a <strong>Full-Stack &amp; Software Engineer</strong> focused on building
              reliable web, mobile, and SaaS systems with strong data security, clean
              layered architecture, and maintainable relational databases.
            </p>
            <div className="profile-tags">
              {[
                "Clean Architecture",
                "SaaS Multi-Tenancy",
                "Row-Level Security",
                "REST APIs",
                "PostgreSQL & Supabase",
              ].map((tag) => (
                <span key={tag} className="profile-tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ── TECHNICAL STACK SECTION ── */}
        <section id="skills" className="section reveal">
          <div className="section-header-row clean-header">
            <div>
              <h2 className="section-title">Technical <em>Stack</em></h2>
            </div>
          </div>

          <TechSphere3D />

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

        {/* ── SELECTED PROJECTS SECTION ── */}
        <section id="projects" className="section reveal">
          <div className="section-header-row clean-header">
            <div>
              <h2 className="section-title">Selected <em>Projects</em></h2>
            </div>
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
              const dockItems = proj.liveUrl
                ? [
                    {
                      key: `${projId}-live`,
                      label: "Live Demo",
                      href: proj.liveUrl,
                      target: "_blank",
                      primary: true,
                    },
                    {
                      key: `${projId}-code`,
                      label: "Code",
                      href: proj.githubUrl,
                      target: "_blank",
                    },
                    {
                      key: `${projId}-specs`,
                      label: "Specs",
                      onClick: () => setSelectedProject(proj),
                      title: "Inspect Architecture Specs",
                    },
                  ]
                : [
                    {
                      key: `${projId}-specs`,
                      label: "Inspect Specs",
                      onClick: () => setSelectedProject(proj),
                      primary: true,
                    },
                    {
                      key: `${projId}-code`,
                      label: "View Code",
                      href: proj.githubUrl,
                      target: "_blank",
                    },
                  ];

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
                        <PortfolioButtonDock
                          items={dockItems}
                          variant="flush"
                          ariaLabel={`${proj.title} actions`}
                        />
                      </div>
                    </div>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </section>

        {/* ── PROFESSIONAL EXPERIENCE (Clean Full-Width Timeline with Org Logos) ── */}
        <section id="experience" className="section reveal">
          <div className="section-header-row clean-header">
            <div>
              <h2 className="section-title">Professional <em>Experience</em></h2>
            </div>
          </div>

          <div className="video-exp-timeline exp-timeline-full">
            {experiences.map((exp, i) => {
              const expDock = [
                ...(exp.demo
                  ? [
                      {
                        key: `exp-${i}-demo`,
                        label: "Live Demo",
                        href: exp.demo,
                        target: "_blank",
                        primary: true,
                      },
                    ]
                  : []),
                ...(exp.github
                  ? [
                      {
                        key: `exp-${i}-code`,
                        label: "View Code",
                        href: exp.github,
                        target: "_blank",
                      },
                    ]
                  : []),
              ];

              return (
                <div key={i} className="video-exp-card">
                  <div className="video-exp-marker">
                    <span className="video-exp-dot" />
                  </div>
                  <div className="video-exp-content">
                    <div className="video-exp-top">
                      <div className="exp-org-header-row">
                        {exp.logo && (
                          <div className="exp-org-logo-wrap">
                            <img
                              src={exp.logo}
                              alt={`${exp.company} logo`}
                              width="40"
                              height="40"
                              loading="lazy"
                            />
                          </div>
                        )}
                        <div>
                          <h3 className="video-exp-role">{exp.role}</h3>
                          <p className="video-exp-company">{exp.company} · {exp.location}</p>
                        </div>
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
                    {expDock.length > 0 && (
                      <div className="video-exp-actions">
                        <PortfolioButtonDock items={expDock} variant="flush" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── VERIFIED CERTIFICATIONS (5 Ordered CS Credentials + Descriptions) ── */}
        <section id="certificates" className="section reveal">
          <div className="section-header-row clean-header">
            <div>
              <h2 className="section-title">Verified <em>Certifications</em></h2>
            </div>
            <PortfolioButton
              variant="21"
              size="sm"
              to="/credentials"
              label={`View All Credentials (${certificates.length + externalNonCodingCertificates.length})`}
            />
          </div>

          <div className="certs-grid clean-certs-grid">
            {certificates.map((cert, i) => (
              <div key={i} className="cert-card clean-cert-card">
                <button
                  type="button"
                  className="cert-thumb-box clean-cert-thumb"
                  onClick={() => {
                    sounds.playClick();
                    setActiveLightbox({
                      images: [cert.image],
                      index: 0,
                      title: `${cert.title} — ${cert.issuer}`,
                    });
                  }}
                  aria-label={`View ${cert.title}`}
                >
                  <img src={cert.image} alt={cert.title} width="640" height="450" loading="lazy" />
                </button>

                <div className="clean-cert-meta">
                  <span className="cert-issuer-text">{cert.issuer}</span>
                  <span className="cert-date">{cert.date}</span>
                </div>

                <h3 className="cert-title">{cert.title}</h3>
                {cert.description && <p className="cert-desc-text">{cert.description}</p>}

                <div className="clean-cert-actions">
                  <PortfolioButton
                    variant="16"
                    size="sm"
                    label="Preview"
                    onClick={() => {
                      setActiveLightbox({
                        images: [cert.image],
                        index: 0,
                        title: `${cert.title} — ${cert.issuer}`,
                      });
                    }}
                  />
                  {cert.verificationUrl && (
                    <PortfolioButton
                      variant="19"
                      size="sm"
                      href={cert.verificationUrl}
                      target="_blank"
                      label="Verify Credential"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Dedicated Entry to External & Non-Coding Credentials Page */}
          <div className="external-creds-banner">
            <div className="external-creds-copy">
              <h3>External &amp; Non-Coding Credentials</h3>
              <p>
                Community service &amp; humanitarian recognition ({externalNonCodingCertificates.length} awards —
                Mulu Feker Organization &amp; Kingdom Sound Ministry) alongside all {certificates.length} CS certificates.
              </p>
            </div>
            <PortfolioButton
              variant="14"
              shape="wide"
              to="/credentials"
              secondaryLabel="Open All Certificates ->"
              label={`View All Certificates (${certificates.length + externalNonCodingCertificates.length})`}
            />
          </div>
        </section>

        {/* ── ACADEMIC EDUCATION SECTION ── */}
        <section id="education" className="section reveal">
          <div className="section-header-row clean-header">
            <div>
              <h2 className="section-title">Academic <em>Education</em></h2>
            </div>
          </div>

          <div className="education-grid">
            {educationData.map((edu, idx) => (
              <div key={idx} className="education-card clean-edu-card">
                <div className="education-icon-box">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="24" height="24" aria-hidden="true">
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
            ))}
          </div>
        </section>

        {/* ── CORE SERVICES SECTION (Placed after Academic Education) ── */}
        <section id="services" className="section reveal">
          <div className="section-header-row clean-header">
            <div>
              <h2 className="section-title">Core <em>Services</em></h2>
            </div>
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

        {/* ── LET'S CONNECT SECTION (Placed before Client Reviews) ── */}
        <section id="contact" className="section reveal">
          <div className="section-header-row clean-header">
            <div>
              <h2 className="section-title">Let's <em>Connect</em></h2>
            </div>
          </div>

          <div className="contact-hero-split">
            <EarthGlobeCanvas accentColor={accentColor} lowPower={isLowPower} />
            <div className="video-contact-right">
              <ContactForm />
              <div className="video-hud-quick-bar">
                <PortfolioButton
                  variant="18"
                  size="sm"
                  label=">_ Toggle CLI Mode"
                  onClick={() => setIsTerminalOpen(true)}
                />
                <PortfolioButton
                  variant="16"
                  size="sm"
                  label={currentMode === "dark" ? "Light Theme" : "Dark Theme"}
                  iconPosition="start"
                  icon={
                    currentMode === "dark" ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14" aria-hidden="true">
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
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14" aria-hidden="true">
                        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                      </svg>
                    )
                  }
                  onClick={() => {
                    const next = toggleThemeMode();
                    setCurrentMode(next);
                  }}
                />
              </div>
            </div>
          </div>

          <div className="contact-grid">
            {contactItems.map((item, i) => {
              const contactDock = [
                ...(item.action && item.actionLabel
                  ? [
                      {
                        key: `c-${i}-act`,
                        label: item.actionLabel,
                        href: item.action,
                        target: item.type === "Telegram" || item.type === "Location" ? "_blank" : undefined,
                        primary: true,
                      },
                    ]
                  : []),
                ...(item.secondaryAction && item.secondaryLabel
                  ? [
                      {
                        key: `c-${i}-sec`,
                        label: item.secondaryLabel,
                        href: item.secondaryAction,
                        target: "_blank",
                      },
                    ]
                  : []),
                ...(item.type !== "Location"
                  ? [
                      {
                        key: `c-${i}-copy`,
                        label: copied === item.type ? "Copied" : "Copy",
                        onClick: () => handleCopy(item.value, item.type),
                        active: copied === item.type,
                        title: `Copy ${item.type}`,
                      },
                    ]
                  : []),
              ];

              return (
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
                    <PortfolioButtonDock
                      items={contactDock}
                      variant="flush"
                      ariaLabel={`${item.title} actions`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── VERIFIED CLIENT REVIEWS SECTION (Placed after Contact) ── */}
        <section id="testimonials" className="section reveal">
          <div className="section-header-row clean-header">
            <div>
              <h2 className="section-title">
                Client <em>Reviews</em> <span className="reviews-score-cyan">(5.0/5.0)</span>
              </h2>
            </div>
            <PortfolioButton
              variant="13"
              size="sm"
              label="Leave a Review"
              iconPosition="start"
              icon={
                <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13" aria-hidden="true">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              }
              onClick={() => setIsReviewModalOpen(true)}
            />
          </div>

          <div className="testimonials-grid">
            {reviews.map((t) => (
              <div key={t.id} className="testimonial-card clean-review-card">
                <div className="testimonial-author" style={{ marginBottom: 12 }}>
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
                  </div>
                  <div className="author-details">
                    <h4 className="author-name">{t.name}</h4>
                    <p className="author-org">{t.role} · {t.organization}</p>
                    <div className="testimonial-stars" style={{ margin: "2px 0" }}>
                      {Array.from({ length: t.rating }).map((_, s) => (
                        <span key={s} className="star-icon">★</span>
                      ))}
                    </div>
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
