import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { sounds } from "../utils/soundEffects";

export interface DockButtonItem {
  key?: string;
  label?: string;
  icon?: React.ReactNode;
  title?: string;
  ariaLabel?: string;
  href?: string;
  to?: string;
  target?: string;
  rel?: string;
  download?: string | boolean;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  primary?: boolean;
  active?: boolean;
  iconOnly?: boolean;
  className?: string;
}

interface PortfolioButtonDockProps {
  items: DockButtonItem[];
  variant?: "default" | "header" | "flush";
  className?: string;
  ariaLabel?: string;
}

export const PortfolioButtonDock: React.FC<PortfolioButtonDockProps> = ({
  items,
  variant = "default",
  className = "",
  ariaLabel,
}) => {
  const dockRef = useRef<HTMLDivElement>(null);

  const isHeader = variant === "header";
  const maxScale = isHeader ? 1.2 : 1.32;
  const maxLift = isHeader ? 4 : 9;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const dock = dockRef.current;
    if (!dock) return;

    const nodes = dock.querySelectorAll<HTMLElement>(".mt-dock-btn");
    nodes.forEach((node) => {
      const r = node.getBoundingClientRect();
      const center = r.left + r.width / 2;
      const dist = Math.abs(e.clientX - center);
      const scale = Math.max(1, maxScale - dist / 110);
      const lift = ((scale - 1) / (maxScale - 1)) * maxLift;
      node.style.transform = `scale(${scale.toFixed(3)}) translateY(${-lift.toFixed(1)}px)`;
    });
  };

  const handlePointerLeave = () => {
    const dock = dockRef.current;
    if (!dock) return;
    dock.querySelectorAll<HTMLElement>(".mt-dock-btn").forEach((node) => {
      node.style.transform = "scale(1) translateY(0px)";
    });
  };

  const variantClass =
    variant === "header"
      ? "mt-dock--header"
      : variant === "flush"
      ? "mt-dock--flush"
      : "";

  return (
    <div
      ref={dockRef}
      className={`mt-dock ${variantClass} ${className}`.trim()}
      role={ariaLabel ? "group" : undefined}
      aria-label={ariaLabel}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {items.map((item, idx) => {
        const cls = [
          "mt-dock-btn",
          item.primary ? "mt-dock-btn--primary" : "",
          item.active ? "is-active" : "",
          item.iconOnly ? "mt-dock-btn--icon-only" : "",
          item.className || "",
        ]
          .filter(Boolean)
          .join(" ");

        const body = (
          <>
            {item.icon}
            {item.label && <span>{item.label}</span>}
          </>
        );

        const key = item.key || `${item.label || "dock-item"}-${idx}`;

        if (item.to) {
          return (
            <Link
              key={key}
              to={item.to}
              className={cls}
              title={item.title || item.label}
              aria-label={item.ariaLabel || item.title || item.label}
              onClick={(e) => {
                sounds.playClick();
                item.onClick?.(e);
              }}
            >
              {body}
            </Link>
          );
        }

        if (item.href) {
          return (
            <a
              key={key}
              href={item.href}
              target={item.target}
              rel={item.target === "_blank" ? item.rel || "noopener noreferrer" : item.rel}
              download={item.download}
              className={cls}
              title={item.title || item.label}
              aria-label={item.ariaLabel || item.title || item.label}
              onClick={(e) => {
                sounds.playClick();
                item.onClick?.(e);
              }}
            >
              {body}
            </a>
          );
        }

        return (
          <button
            key={key}
            type="button"
            className={cls}
            title={item.title || item.label}
            aria-label={item.ariaLabel || item.title || item.label}
            aria-pressed={item.active}
            onClick={(e) => {
              sounds.playClick();
              item.onClick?.(e);
            }}
          >
            {body}
          </button>
        );
      })}
    </div>
  );
};

export default PortfolioButtonDock;
