import React, { useRef, useState } from "react";
import "./HoloPortraitFrame.css";

interface HoloPortraitFrameProps {
  src?: string;
  alt?: string;
  size?: "md" | "lg";
  badgeText?: string;
}

export const HoloPortraitFrame: React.FC<HoloPortraitFrameProps> = ({
  src = "/merdi.jpg",
  alt = "Merdekiyos Tasew — Full-Stack & Software Engineer",
  size = "lg",
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [imageError, setImageError] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 16;
    const rx = (0.5 - py) * 16;
    setTilt({
      rx,
      ry,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      ref={frameRef}
      className={`cyber-bezel-outer cyber-bezel-${size} ${tilt.active ? "is-tilting" : ""}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        {
          "--rx": `${tilt.rx.toFixed(2)}deg`,
          "--ry": `${tilt.ry.toFixed(2)}deg`,
          "--gx": `${tilt.gx.toFixed(1)}%`,
          "--gy": `${tilt.gy.toFixed(1)}%`,
        } as React.CSSProperties
      }
    >
      {/* Backlit atmospheric glow */}
      <div className="cyber-bezel-aura" aria-hidden="true" />

      {/* 3D Tilted Metallic Bezel */}
      <div className="cyber-bezel-3d">
        {/* Outer sculpted gunmetal frame */}
        <div className="cyber-bezel-chassis" aria-hidden="true">
          {/* Glowing Neon Edge Bars (top, bottom, left, right) */}
          <span className="bezel-neon bezel-neon-top" />
          <span className="bezel-neon bezel-neon-bottom" />
          <span className="bezel-neon bezel-neon-left" />
          <span className="bezel-neon bezel-neon-right" />
        </div>

        {/* Inner Portrait Viewport */}
        <div className="cyber-bezel-viewport">
          {!imageError ? (
            <img
              src={src}
              alt={alt}
              className="cyber-portrait-img"
              loading="eager"
              decoding="async"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="cyber-portrait-fallback">MT</div>
          )}

          {/* Subtle depth vignette & dynamic glass specular */}
          <div className="cyber-portrait-vignette" aria-hidden="true" />
          <div className="cyber-portrait-specular" aria-hidden="true" />
        </div>

        {/* Luminous Swirling Energy Ribbon (matching reference video) */}
        <svg
          className="cyber-energy-ribbon"
          viewBox="0 0 420 120"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ribbonGrad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="20%" stopColor="#67e8f9" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="80%" stopColor="#a78bfa" stopOpacity="0.8" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
            <filter id="ribbonGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d="M 10 85 Q 140 20, 260 58 T 410 72"
            stroke="url(#ribbonGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            filter="url(#ribbonGlow)"
          />
          <circle cx="38" cy="72" r="2.8" fill="#a5f3fc" filter="url(#ribbonGlow)" />
          <circle cx="378" cy="68" r="2.5" fill="#c4b5fd" filter="url(#ribbonGlow)" />
        </svg>
      </div>
    </div>
  );
};

export default HoloPortraitFrame;
