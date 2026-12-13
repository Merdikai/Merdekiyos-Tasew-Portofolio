import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import "./ThreeBackground.css";
import { sounds } from "../utils/soundEffects";

/** Deterministic [0, 1) hash for pure WebGL geometry generation inside useMemo. */
const seeded01 = (seed: number): number => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

export type VisualMode = "nebula" | "matrix" | "warp";

interface ThreeBackgroundProps {
  initialMode?: VisualMode;
  showControls?: boolean;
}

const getActiveAccentColor = (): string => {
  if (typeof window === "undefined") return "#ffffff";
  const style = getComputedStyle(document.documentElement);
  return style.getPropertyValue("--gold").trim() || "#ffffff";
};

const getActiveAccentId = (): string => {
  if (typeof document === "undefined") return "mono";
  return document.documentElement.getAttribute("data-accent") || "mono";
};

const getActiveMode = (): "light" | "dark" => {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
};

/* Create a crisp soft-radial star sprite texture so particles look like real stars, not squares */
function createStarTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.18, "rgba(220,248,255,0.85)");
    grad.addColorStop(0.45, "rgba(103,232,249,0.22)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/* ── Scroll-linked Camera + Pointer Parallax Rig ── */
const CameraChoreographer: React.FC<{
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
  isPlaying: boolean;
}> = ({ pointerRef, scrollProgressRef, isPlaying }) => {
  const smoothedScroll = useRef(0);
  const smoothedPointer = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetScroll = scrollProgressRef.current;
    smoothedScroll.current = THREE.MathUtils.lerp(smoothedScroll.current, targetScroll, dt * 3.5);

    smoothedPointer.current.x = THREE.MathUtils.lerp(
      smoothedPointer.current.x,
      pointerRef.current.x,
      dt * 4
    );
    smoothedPointer.current.y = THREE.MathUtils.lerp(
      smoothedPointer.current.y,
      pointerRef.current.y,
      dt * 4
    );

    const s = smoothedScroll.current;
    const targetX = Math.sin(s * Math.PI * 1.5) * 1.8 + smoothedPointer.current.x * 0.9;
    const targetY = -s * 4.5 + smoothedPointer.current.y * 0.7;
    const targetZ = 16 - Math.sin(s * Math.PI) * 2.5;

    const cam = state.camera;
    if (isPlaying) {
      cam.position.set(
        THREE.MathUtils.lerp(cam.position.x, targetX, dt * 3),
        THREE.MathUtils.lerp(cam.position.y, targetY, dt * 3),
        THREE.MathUtils.lerp(cam.position.z, targetZ, dt * 3)
      );
    }
    cam.lookAt(0, -s * 3.0, -4);
  });

  return null;
};

/* ── Mode 1: Deep-Space Volumetric Nebula & Micro-Constellations ── */
const NebulaScene: React.FC<{
  accentColor: string;
  accentId: string;
  themeMode: "light" | "dark";
  isPlaying: boolean;
  lowPower: boolean;
  starTex: THREE.CanvasTexture;
}> = ({ accentColor, accentId, themeMode, isPlaying, lowPower, starTex }) => {
  const farStarsRef = useRef<THREE.Points>(null);
  const nearDustRef = useRef<THREE.Points>(null);

  const farCount = lowPower ? 500 : 1800;
  const nearCount = lowPower ? 120 : 380;

  const { farPos, farCol } = useMemo(() => {
    const pos = new Float32Array(farCount * 3);
    const col = new Float32Array(farCount * 3);
    const isMono = accentId === "mono";
    const isGold = accentId === "midnight-gold" || accentId === "gold";
    const cAccent = new THREE.Color(accentColor);
    const cSecondary = new THREE.Color(
      themeMode === "light"
        ? "#64748b"
        : isMono
          ? "#ffffff"
          : isGold
            ? "#f3dfb9"
            : "#cbd5e1"
    );
    const cSlate = new THREE.Color(
      themeMode === "light"
        ? "#94a3b8"
        : isMono
          ? "#71717a"
          : "#64748b"
    );

    for (let i = 0; i < farCount; i++) {
      pos[i * 3] = (seeded01(i * 4 + 1) - 0.5) * 52;
      pos[i * 3 + 1] = (seeded01(i * 4 + 2) - 0.5) * 38;
      pos[i * 3 + 2] = -seeded01(i * 4 + 3) * 34 - 2;

      const r = seeded01(i * 4 + 4);
      const chosen = r > 0.65 ? cAccent : r > 0.32 ? cSecondary : cSlate;
      col[i * 3] = chosen.r;
      col[i * 3 + 1] = chosen.g;
      col[i * 3 + 2] = chosen.b;
    }
    return { farPos: pos, farCol: col };
  }, [farCount, accentColor, accentId, themeMode]);

  const nearPos = useMemo(() => {
    const pos = new Float32Array(nearCount * 3);
    for (let i = 0; i < nearCount; i++) {
      pos[i * 3] = (seeded01(i * 3 + 10001) - 0.5) * 28;
      pos[i * 3 + 1] = (seeded01(i * 3 + 10002) - 0.5) * 22;
      pos[i * 3 + 2] = (seeded01(i * 3 + 10003) - 0.5) * 14 - 2;
    }
    return pos;
  }, [nearCount]);

  useFrame(({ clock }) => {
    if (!isPlaying) return;
    const t = clock.getElapsedTime();
    if (farStarsRef.current) {
      farStarsRef.current.rotation.y = t * 0.014;
    }
    if (nearDustRef.current) {
      nearDustRef.current.rotation.y = -t * 0.028;
      nearDustRef.current.position.y = Math.sin(t * 0.2) * 0.35;
    }
  });

  return (
    <group>
      <points ref={farStarsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[farPos, 3]} />
          <bufferAttribute attach="attributes-color" args={[farCol, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.22}
          map={starTex}
          vertexColors
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      <points ref={nearDustRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nearPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={accentColor}
          size={0.34}
          map={starTex}
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
};

/* ── Mode 2: Cyber Matrix Precision Wavefield ── */
const MatrixScene: React.FC<{
  accentColor: string;
  isPlaying: boolean;
  lowPower: boolean;
  starTex: THREE.CanvasTexture;
}> = ({ accentColor, isPlaying, lowPower, starTex }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const cols = lowPower ? 28 : 48;
  const rows = lowPower ? 28 : 48;
  const count = cols * rows;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    let idx = 0;
    for (let ix = 0; ix < cols; ix++) {
      for (let iy = 0; iy < rows; iy++) {
        pos[idx * 3] = (ix - cols / 2) * 0.9;
        pos[idx * 3 + 1] = -4.5;
        pos[idx * 3 + 2] = (iy - rows / 2) * 0.9 - 6;
        idx++;
      }
    }
    return pos;
  }, [cols, rows, count]);

  useFrame(({ clock }) => {
    if (!isPlaying || !pointsRef.current) return;
    const t = clock.getElapsedTime() * 1.2;
    const attr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    let idx = 0;
    for (let ix = 0; ix < cols; ix++) {
      for (let iy = 0; iy < rows; iy++) {
        arr[idx * 3 + 1] =
          -4.5 + Math.sin((ix + t) * 0.3) * 0.55 + Math.cos((iy + t) * 0.3) * 0.55;
        idx++;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} rotation={[0.25, 0, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={accentColor}
        size={0.22}
        map={starTex}
        transparent
        opacity={0.72}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
};

/* ── Mode 3: Warp Drive Tunnel ── */
const WarpScene: React.FC<{
  accentColor: string;
  isPlaying: boolean;
  lowPower: boolean;
  starTex: THREE.CanvasTexture;
}> = ({ accentColor, isPlaying, lowPower, starTex }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const count = lowPower ? 450 : 1400;

  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (seeded01(i * 4 + 20001) - 0.5) * 28;
      pos[i * 3 + 1] = (seeded01(i * 4 + 20002) - 0.5) * 24;
      pos[i * 3 + 2] = (seeded01(i * 4 + 20003) - 0.5) * 42;
      vel[i] = seeded01(i * 4 + 20004) * 0.22 + 0.1;
    }
    return { positions: pos, velocities: vel };
  }, [count]);

  useFrame((_, delta) => {
    if (!isPlaying || !pointsRef.current) return;
    const dt = Math.min(delta, 0.05) * 60;
    const attr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 2] += velocities[i] * dt;
      if (arr[i * 3 + 2] > 18) {
        arr[i * 3 + 2] = -24;
        arr[i * 3] = (Math.random() - 0.5) * 28;
        arr[i * 3 + 1] = (Math.random() - 0.5) * 24;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={accentColor}
        size={0.26}
        map={starTex}
        transparent
        opacity={0.82}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
};

export const ThreeBackground: React.FC<ThreeBackgroundProps> = ({
  initialMode = "nebula",
  showControls = true,
}) => {
  const [mode, setMode] = useState<VisualMode>(initialMode);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return false;
    }
    return true;
  });
  const [lowPower, setLowPower] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("merdi_low_power");
      if (saved !== null) return saved === "true";
    } catch {
      // ignore
    }
    return true;
  });
  const [isControlsOpen, setIsControlsOpen] = useState<boolean>(false);
  const [accentColor, setAccentColor] = useState<string>(getActiveAccentColor);
  const [accentId, setAccentId] = useState<string>(getActiveAccentId);
  const [themeMode, setThemeMode] = useState<"light" | "dark">(getActiveMode);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);
  const [isTabVisible, setIsTabVisible] = useState<boolean>(() =>
    typeof document === "undefined" ? true : document.visibilityState === "visible"
  );
  const starTex = useMemo(() => createStarTexture(), []);

  useEffect(() => {
    const updateScrollProgress = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };
    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
    };
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    const handleThemeChange = () => {
      setAccentColor(getActiveAccentColor());
      setAccentId(getActiveAccentId());
      setThemeMode(getActiveMode());
    };
    handleThemeChange();
    window.addEventListener("portfolio-theme-change", handleThemeChange);
    return () => window.removeEventListener("portfolio-theme-change", handleThemeChange);
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  const handleModeSelect = (selected: VisualMode) => {
    sounds.playWhoosh();
    setMode(selected);
  };

  const togglePlay = () => {
    sounds.playClick();
    setIsPlaying((prev) => !prev);
  };

  const toggleLowPower = () => {
    sounds.playClick();
    setLowPower((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("merdi_low_power", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <>
      <div className="three-bg-container" aria-hidden="true">
        <Canvas
          frameloop={isPlaying && isTabVisible ? "always" : "demand"}
          camera={{ position: [0, 0, 16], fov: 50 }}
          dpr={lowPower ? [1, 1] : [1, 1.5]}
          gl={{
            alpha: true,
            antialias: !lowPower,
            powerPreference: lowPower ? "low-power" : "high-performance",
          }}
          className="three-canvas"
        >
          <CameraChoreographer
            pointerRef={pointerRef}
            scrollProgressRef={scrollProgressRef}
            isPlaying={isPlaying}
          />

          {mode === "nebula" && (
            <NebulaScene
              accentColor={accentColor}
              accentId={accentId}
              themeMode={themeMode}
              isPlaying={isPlaying}
              lowPower={lowPower}
              starTex={starTex}
            />
          )}
          {mode === "matrix" && (
            <MatrixScene accentColor={accentColor} isPlaying={isPlaying} lowPower={lowPower} starTex={starTex} />
          )}
          {mode === "warp" && (
            <WarpScene accentColor={accentColor} isPlaying={isPlaying} lowPower={lowPower} starTex={starTex} />
          )}

          {!lowPower && themeMode === "dark" && (
            <EffectComposer multisampling={0}>
              <Bloom luminanceThreshold={0.3} mipmapBlur intensity={0.45} />
              <Vignette eskil={false} offset={0.22} darkness={0.55} />
            </EffectComposer>
          )}
        </Canvas>

        {/* Architectural Coordinate Grid + Subtle Ambient Lighting (matching video) */}
        <div className="video-arch-grid" />
        <div className="video-vignette" />
        <div className="video-ambient-glow" />
      </div>

      {/* Interactive VFX & Performance HUD Controller (Zero emojis, frosted glass precision) */}
      {showControls && (
        <div className="vfx-controller">
          <button
            className={`vfx-toggle-btn ${isControlsOpen ? "is-open" : ""}`}
            onClick={() => {
              sounds.playClick();
              setIsControlsOpen(!isControlsOpen);
            }}
            title="Configure 3D Engine"
            aria-expanded={isControlsOpen}
            type="button"
          >
            <span className={`vfx-pulse-dot ${!isPlaying ? "paused" : ""}`} aria-hidden="true" />
            <span className="vfx-btn-title">3D Engine</span>
            <span className="vfx-mode-tag">{mode}</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              width="13"
              height="13"
              aria-hidden="true"
              style={{
                transform: isControlsOpen ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 0.2s",
              }}
            >
              <path d="M18 15l-6-6-6 6" />
            </svg>
          </button>

          {isControlsOpen && (
            <div className="vfx-drawer" role="dialog" aria-label="3D Engine Settings">
              <div className="vfx-drawer-header">
                <span>Render Scene</span>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="vfx-pause-btn"
                  title={isPlaying ? "Pause 3D Scene" : "Resume 3D Scene"}
                >
                  {isPlaying ? "Pause" : "Resume"}
                </button>
              </div>

              <div className="vfx-mode-options">
                <button
                  type="button"
                  className={`vfx-mode-btn ${mode === "nebula" ? "active" : ""}`}
                  onClick={() => handleModeSelect("nebula")}
                >
                  <span className="vfx-icon-box" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16">
                      <circle cx="12" cy="12" r="3" />
                      <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-24 12 12)" />
                      <circle cx="19" cy="7" r="1.2" fill="currentColor" />
                    </svg>
                  </span>
                  <div>
                    <strong>Cosmic Nebula</strong>
                    <small>Layered starfield &amp; spatial depth</small>
                  </div>
                </button>

                <button
                  type="button"
                  className={`vfx-mode-btn ${mode === "matrix" ? "active" : ""}`}
                  onClick={() => handleModeSelect("matrix")}
                >
                  <span className="vfx-icon-box" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16">
                      <rect x="3" y="3" width="7" height="7" rx="1.5" />
                      <rect x="14" y="3" width="7" height="7" rx="1.5" />
                      <rect x="3" y="14" width="7" height="7" rx="1.5" />
                      <rect x="14" y="14" width="7" height="7" rx="1.5" />
                    </svg>
                  </span>
                  <div>
                    <strong>Cyber Matrix</strong>
                    <small>Harmonic 3D coordinate lattice</small>
                  </div>
                </button>

                <button
                  type="button"
                  className={`vfx-mode-btn ${mode === "warp" ? "active" : ""}`}
                  onClick={() => handleModeSelect("warp")}
                >
                  <span className="vfx-icon-box" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16">
                      <path d="M5 12h14" />
                      <path d="m13 6 6 6-6 6" />
                      <path d="M3 8h6M3 16h6" opacity="0.5" />
                    </svg>
                  </span>
                  <div>
                    <strong>Warp Drive</strong>
                    <small>High-velocity particle stream</small>
                  </div>
                </button>
              </div>

              <div className="vfx-perf-row">
                <div>
                  <strong>Low-Power Mode</strong>
                  <small>Reduced GPU frame budget</small>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={lowPower}
                  onClick={toggleLowPower}
                  className={`vfx-switch ${lowPower ? "on" : ""}`}
                >
                  <span className="vfx-switch-thumb" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default ThreeBackground;
