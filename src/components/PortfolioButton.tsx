import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { sounds } from "../utils/soundEffects";

export type ButtonVariant = "12" | "13" | "14" | "16" | "18" | "19" | "21";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonShape = "standard" | "pill" | "wide";

export interface PortfolioButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  secondaryLabel?: string;
  label?: string;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  iconPosition?: "start" | "end";
  href?: string;
  to?: string;
  target?: string;
  rel?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  className?: string;
  title?: string;
  ariaLabel?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
}

const SCRAMBLE_GLYPHS = "!<>-_\\/[]{}—=+*^?#01";

export const PortfolioButton: React.FC<PortfolioButtonProps> = ({
  variant = "12",
  size = "md",
  shape = "standard",
  secondaryLabel = "Launch Now ->",
  label,
  children,
  icon,
  iconPosition = "end",
  href,
  to,
  target,
  rel,
  type = "button",
  disabled = false,
  className = "",
  title,
  ariaLabel,
  onClick,
}) => {
  const elRef = useRef<HTMLElement>(null);
  const timerRef = useRef<number | null>(null);

  const textValue =
    typeof label === "string"
      ? label
      : typeof children === "string"
      ? children
      : "";

  const [displayText, setDisplayText] = useState<string>(textValue);

  useEffect(() => {
    setDisplayText(textValue);
  }, [textValue]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const sizeClass =
    size === "sm"
      ? "size-compact"
      : shape === "pill"
      ? "size-pill"
      : shape === "wide"
      ? "size-wide"
      : "size-standard";

  const baseClass = `mt-btn mt-btn--${variant} ${sizeClass} ${className}`.trim();

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = elRef.current;
    if (!el || disabled) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();

    if (variant === "16") {
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      el.style.setProperty("--mx", `${x.toFixed(1)}px`);
      el.style.setProperty("--my", `${y.toFixed(1)}px`);
      el.style.transform = `translate3d(${((x - r.width / 2) * 0.22).toFixed(1)}px, ${((y - r.height / 2) * 0.26).toFixed(1)}px, 0)`;
    } else if (variant === "19") {
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -20;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 20;
      el.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
    }
  };

  const handlePointerLeave = () => {
    if (elRef.current) elRef.current.style.transform = "";
  };

  const handlePointerEnter = () => {
    if (disabled) return;
    sounds.playHover();
    if (variant !== "18" || !textValue) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    let iter = 0;
    timerRef.current = window.setInterval(() => {
      setDisplayText(
        textValue
          .split("")
          .map((c, i) =>
            c === " "
              ? " "
              : i < iter
              ? textValue[i]
              : SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)]
          )
          .join("")
      );
      iter += 0.65;
      if (iter >= textValue.length) {
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setDisplayText(textValue);
      }
    }, 24);
  };

  const content = (
    <>
      {icon && iconPosition === "start" && icon}
      {variant === "21" && textValue ? (
        <span>
          {textValue.split("").map((ch, i) => (
            <span
              key={i}
              className="mt-btn--21-char"
              style={{ transitionDelay: `${i * 20}ms` }}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </span>
      ) : (
        <span>{variant === "18" && textValue ? displayText : children ?? label}</span>
      )}
      {icon && iconPosition === "end" && icon}
    </>
  );

  const innerNode =
    variant === "13" ? (
      <span className="mt-btn--13-inner">{content}</span>
    ) : variant === "14" ? (
      <span className="mt-btn--14-cube">
        <span className="mt-btn--14-face mt-btn--14-front">{content}</span>
        <span className="mt-btn--14-face mt-btn--14-bottom">{secondaryLabel}</span>
      </span>
    ) : variant === "19" ? (
      <span className="mt-btn--19-label">{content}</span>
    ) : (
      content
    );

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    if (disabled) return;
    sounds.playClick();
    onClick?.(e);
  };

  const renderElement = () => {
    if (to) {
      return (
        <Link
          ref={elRef as React.Ref<HTMLAnchorElement>}
          to={to}
          className={baseClass}
          title={title}
          aria-label={ariaLabel}
          onClick={handleClick}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerEnter={handlePointerEnter}
        >
          {innerNode}
        </Link>
      );
    }
    if (href) {
      return (
        <a
          ref={elRef as React.Ref<HTMLAnchorElement>}
          href={href}
          target={target}
          rel={target === "_blank" ? rel || "noopener noreferrer" : rel}
          className={baseClass}
          title={title}
          aria-label={ariaLabel}
          onClick={handleClick}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerEnter={handlePointerEnter}
        >
          {innerNode}
        </a>
      );
    }
    return (
      <button
        ref={elRef as React.Ref<HTMLButtonElement>}
        type={type}
        disabled={disabled}
        className={baseClass}
        title={title}
        aria-label={ariaLabel}
        onClick={handleClick}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerEnter={handlePointerEnter}
      >
        {innerNode}
      </button>
    );
  };

  if (variant === "19") {
    return <span className="mt-btn--19-wrap">{renderElement()}</span>;
  }

  return renderElement();
};

export default PortfolioButton;
