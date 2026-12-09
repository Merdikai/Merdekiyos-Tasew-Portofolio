import React, { useEffect, useRef } from "react";
import "./ExperienceChip3D.css";

interface ExperienceChip3DProps {
  accentColor?: string;
  lowPower?: boolean;
}

export const ExperienceChip3D: React.FC<ExperienceChip3DProps> = ({ lowPower = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Crisp rising glowing binary ("0" / "1") data stream overlay over the studio CPU render
  useEffect(() => {
    if (lowPower) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const streams = Array.from({ length: 28 }, () => ({
      x: Math.random() * 440,
      y: Math.random() * 420,
      speed: 0.45 + Math.random() * 0.75,
      char: Math.random() > 0.5 ? "1" : "0",
      alpha: 0.25 + Math.random() * 0.55,
      size: 10 + Math.floor(Math.random() * 4),
    }));

    const draw = () => {
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.clearRect(0, 0, w, h);
      ctx.textAlign = "center";

      for (const s of streams) {
        s.y -= s.speed;
        if (s.y < -16) {
          s.y = h + 16;
          s.x = (0.12 + Math.random() * 0.76) * w;
          s.char = Math.random() > 0.5 ? "1" : "0";
        }
        const edgeFade = Math.sin(Math.min(1, Math.max(0, s.y / h)) * Math.PI);
        ctx.font = `600 ${s.size}px "JetBrains Mono", monospace`;
        ctx.fillStyle = `rgba(165, 243, 252, ${(s.alpha * edgeFade).toFixed(3)})`;
        ctx.fillText(s.char, s.x % w, s.y);
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [lowPower]);

  return (
    <div className="exp-chip-studio-box">
      <div className="exp-chip-studio-glow" aria-hidden="true" />
      <img
        src="/images/3d/experience-chip.jpg"
        alt="3D Cyber Processor & Circuit Architecture"
        width="560"
        height="560"
        loading="lazy"
        className="exp-chip-studio-img"
      />
      <canvas ref={canvasRef} className="exp-chip-binary-canvas" aria-hidden="true" />
    </div>
  );
};

export default ExperienceChip3D;
