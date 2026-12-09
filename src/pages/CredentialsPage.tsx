import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ThreeBackground from "../components/ThreeBackground";
import TerminalDrawer from "../components/TerminalDrawer";
import {
  certificates,
  externalNonCodingCertificates,
  type Certificate,
} from "../data/portfolioData";
import { sounds } from "../utils/soundEffects";
import "./CredentialsPage.css";

type FilterTab = "all" | "coding" | "external";

export const CredentialsPage: React.FC = () => {
  const [filter, setFilter] = useState<FilterTab>("all");
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [lightboxCert, setLightboxCert] = useState<Certificate | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxCert(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const showCoding = filter === "all" || filter === "coding";
  const showExternal = filter === "all" || filter === "external";

  const renderCard = (cert: Certificate, index: number, categoryLabel: string) => (
    <article key={`${cert.title}-${index}`} className="cred-card">
      <button
        type="button"
        className="cred-thumb-btn"
        onClick={() => {
          sounds.playClick();
          setLightboxCert(cert);
        }}
        aria-label={`Inspect ${cert.title}`}
      >
        <img src={cert.image} alt={cert.title} width="640" height="450" loading="lazy" />
      </button>

      <div className="cred-card-body">
        <div className="cred-meta-top">
          <span className="cred-issuer">{cert.issuer}</span>
          <span className="cred-date">{cert.date}</span>
        </div>

        <h2 className="cred-title">{cert.title}</h2>
        <span className="cred-cat-note">{categoryLabel}</span>

        <div className="cred-card-actions">
          <button
            type="button"
            className="cred-btn-secondary"
            onClick={() => {
              sounds.playClick();
              setLightboxCert(cert);
            }}
          >
            View Full Size
          </button>
          {cert.verificationUrl && (
            <a
              href={cert.verificationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cred-btn-primary"
              onClick={() => sounds.playClick()}
            >
              Verify Online
            </a>
          )}
        </div>
      </div>
    </article>
  );

  return (
    <div className="credentials-shell">
      <ThreeBackground initialMode="nebula" showControls={false} />
      <Header logoText="MT" onOpenTerminal={() => setIsTerminalOpen(true)} />

      <main className="credentials-main">
        <div className="cred-topbar">
          <Link to="/" className="cred-back-link" onClick={() => sounds.playClick()}>
            &larr; Back to Portfolio
          </Link>
        </div>

        <div className="cred-hero">
          <h1 className="cred-heading">All Credentials &amp; Certifications</h1>
          <p className="cred-subtitle">
            Computer science certifications, bootcamp &amp; hackathon credentials, alongside
            humanitarian and ministry service awards.
          </p>

          <div className="cred-filter-row" role="tablist" aria-label="Filter credentials">
            <button
              type="button"
              role="tab"
              aria-selected={filter === "all"}
              className={`cred-tab-btn ${filter === "all" ? "active" : ""}`}
              onClick={() => {
                sounds.playClick();
                setFilter("all");
              }}
            >
              All ({certificates.length + externalNonCodingCertificates.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === "coding"}
              className={`cred-tab-btn ${filter === "coding" ? "active" : ""}`}
              onClick={() => {
                sounds.playClick();
                setFilter("coding");
              }}
            >
              Computer Science &amp; Coding ({certificates.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === "external"}
              className={`cred-tab-btn ${filter === "external" ? "active" : ""}`}
              onClick={() => {
                sounds.playClick();
                setFilter("external");
              }}
            >
              External Non-Coding ({externalNonCodingCertificates.length})
            </button>
          </div>
        </div>

        {showCoding && (
          <section className="cred-group">
            <h2 className="cred-group-title">Computer Science &amp; Software Engineering</h2>
            <div className="cred-grid">
              {certificates.map((cert, i) =>
                renderCard(cert, i, `#${i + 1} Technical Credential`)
              )}
            </div>
          </section>
        )}

        {showExternal && (
          <section className="cred-group">
            <h2 className="cred-group-title">External &amp; Non-Coding Credentials</h2>
            <div className="cred-grid cred-grid-2">
              {externalNonCodingCertificates.map((cert, i) =>
                renderCard(cert, i, "Humanitarian & Community Service")
              )}
            </div>
          </section>
        )}
      </main>

      <Footer copyrightText="Merdekiyos Tasew" />

      <TerminalDrawer
        isOpen={isTerminalOpen}
        onClose={() => setIsTerminalOpen(false)}
      />

      {lightboxCert && (
        <div
          className="cred-lightbox-overlay"
          onClick={() => setLightboxCert(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxCert.title}
        >
          <div className="cred-lightbox-panel" onClick={(e) => e.stopPropagation()}>
            <div className="cred-lightbox-head">
              <div>
                <strong>{lightboxCert.title}</strong>
                <span>{lightboxCert.issuer} · {lightboxCert.date}</span>
              </div>
              <button
                type="button"
                className="cred-lightbox-close"
                onClick={() => setLightboxCert(null)}
                aria-label="Close certificate preview"
              >
                ×
              </button>
            </div>
            <div className="cred-lightbox-img-wrap">
              <img src={lightboxCert.image} alt={lightboxCert.title} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CredentialsPage;
