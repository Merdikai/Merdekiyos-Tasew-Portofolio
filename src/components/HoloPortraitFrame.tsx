import React, { useRef, useState } from "react";
import "./HoloPortraitFrame.css";

interface HoloPortraitFrameProps {
  src?: string;
  alt?: string;
  size?: "md" | "lg";
}

export const HoloPortraitFrame: React.FC<HoloPortraitFrameProps> = ({
  src = "/merdi-cutout.png",
  alt = "Merdekiyos Tasew — Full-Stack & Software Engineer",
  size = "lg",
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [fallbackLevel, setFallbackLevel] = useState<0 | 1 | 2>(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });

  const useCutout = src === "/merdi.jpg" || src === "/merdi-cutout.png";
  const resolvedSrc =
    fallbackLevel === 0
      ? useCutout
        ? "/merdi-cutout.png"
        : src
      : fallbackLevel === 1
      ? "/merdi.jpg"
      : "";

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 6,
      ry: (px - 0.5) * 8,
      mx: px * 100,
      my: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  };

  return (
    <div
      ref={frameRef}
      className={`portrait-stage portrait-stage-${size} ${tilt.active ? "is-tilting" : ""}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        {
          "--rx": `${tilt.rx.toFixed(2)}deg`,
          "--ry": `${tilt.ry.toFixed(2)}deg`,
          "--mx": `${tilt.mx.toFixed(1)}%`,
          "--my": `${tilt.my.toFixed(1)}%`,
        } as React.CSSProperties
      }
    >
      {/* Slowly hovering atmospheric aura connecting silhouette to active theme background */}
      <div className="portrait-bg-aurora" aria-hidden="true" />
      <div className="portrait-bg-secondary-glow" aria-hidden="true" />

      <div className="portrait-tilt-plane">
        {fallbackLevel < 2 ? (
          <picture className="portrait-picture">
            {fallbackLevel === 0 && useCutout && (
              <source srcSet="/merdi-cutout.webp" type="image/webp" />
            )}
            <img
              src={resolvedSrc}
              alt={alt}
              className="portrait-cutout-img"
              width={440}
              height={480}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              onError={() => setFallbackLevel((prev) => (prev < 2 ? ((prev + 1) as 0 | 1 | 2) : 2))}
            />
          </picture>
        ) : (
          <div className="portrait-fallback">MT</div>
        )}
      </div>
    </div>
  );
};

export default HoloPortraitFrame;
