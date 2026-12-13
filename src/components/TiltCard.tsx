import React, { useRef, useCallback, useEffect } from "react";
import "./TiltCard.css";
import { sounds } from "../utils/soundEffects";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  scale?: number;
  glare?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}

const DEFAULT_TRANSFORM = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";

export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = "",
  maxTilt = 12,
  scale = 1.02,
  glare = true,
  onClick,
  style = {},
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const card = cardRef.current;
      if (!card) return;
      const clientX = e.clientX;
      const clientY = e.clientY;

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const mouseX = clientX - rect.left;
        const mouseY = clientY - rect.top;
        const pctX = (mouseX / rect.width) * 2 - 1;
        const pctY = (mouseY / rect.height) * 2 - 1;

        const rotateX = -pctY * maxTilt;
        const rotateY = pctX * maxTilt;

        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`;

        if (glare && glareRef.current) {
          const glareX = (mouseX / rect.width) * 100;
          const glareY = (mouseY / rect.height) * 100;
          glareRef.current.style.opacity = "0.45";
          glareRef.current.style.transition = "none";
          glareRef.current.style.background = `radial-gradient(circle at ${glareX.toFixed(1)}% ${glareY.toFixed(1)}%, rgba(255, 255, 255, 0.8) 0%, rgba(99, 102, 241, 0.12) 40%, transparent 80%)`;
        }
      });
    },
    [maxTilt, scale, glare]
  );

  const handleMouseEnter = useCallback(() => {
    sounds.playHover();
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (cardRef.current) {
      cardRef.current.style.transform = DEFAULT_TRANSFORM;
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = "0";
      glareRef.current.style.transition = "opacity 0.5s ease";
    }
  }, []);

  return (
    <div
      ref={cardRef}
      className={`tilt-card-wrapper ${className}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        ...style,
        transform: DEFAULT_TRANSFORM,
      }}
    >
      <div className="tilt-card-content">{children}</div>
      {glare && <div ref={glareRef} className="tilt-card-glare" style={{ opacity: 0 }} />}
    </div>
  );
};

export default TiltCard;
