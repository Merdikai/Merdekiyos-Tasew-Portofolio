import React, { useRef, useState } from "react";
import "./HoloPortraitFrame.css";

interface HoloPortraitFrameProps {
  src?: string;
  alt?: string;
  size?: "md" | "lg";
}

export const HoloPortraitFrame: React.FC<HoloPortraitFrameProps> = ({
  src = "/merdi.jpg",
  alt = "Merdekiyos Tasew — Full-Stack & Software Engineer",
  size = "lg",
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [imageError, setImageError] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const webpSrc = src === "/merdi.jpg" ? "/merdi.webp" : undefined;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false });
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
        } as React.CSSProperties
      }
    >
      <div className="portrait-soft-aura" aria-hidden="true" />

      <div className="portrait-tilt-plane">
        <div className="portrait-masked-canvas">
          {!imageError ? (
            <picture className="portrait-picture">
              {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
              <img
                src={src}
                alt={alt}
                className="portrait-clean-img"
                width={440}
                height={500}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                onError={() => setImageError(true)}
              />
            </picture>
          ) : (
            <div className="portrait-fallback">MT</div>
          )}

          {/* Gradual color transition connecting outer portrait pixels to page background */}
          <div className="portrait-bg-connector" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
};

export default HoloPortraitFrame;
