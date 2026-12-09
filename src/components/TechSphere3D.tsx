import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, Environment, Lightformer } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import "./TechSphere3D.css";

interface TechSphere3DProps {
  accentColor: string;
  lowPower?: boolean;
}

const renderTechGlyph = (id: string) => {
  switch (id) {
    case "react":
      return (
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#38bdf8" strokeWidth="1.6">
          <circle cx="12" cy="12" r="2.3" fill="#38bdf8" />
          <ellipse cx="12" cy="12" rx="10" ry="4" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
        </svg>
      );
    case "ts":
      return <span className="tech-glyph-tile" style={{ background: "linear-gradient(135deg, #3b82f6, #1d4ed8)" }}>TS</span>;
    case "angular":
      return (
        <svg viewBox="0 0 24 24" width="26" height="26">
          <path d="M12 2L3 5.5L4.4 17.2L12 22L19.6 17.2L21 5.5L12 2Z" fill="#e11d48" />
          <path d="M12 5.2L7.2 16.5H9.1L10.1 14H13.9L14.9 16.5H16.8L12 5.2ZM10.8 12.2L12 9.1L13.2 12.2H10.8Z" fill="#ffffff" />
        </svg>
      );
    case "dotnet":
      return <span className="tech-glyph-tile" style={{ background: "linear-gradient(135deg, #6366f1, #4338ca)" }}>.NET</span>;
    case "aws":
      return <span className="tech-glyph-tile" style={{ background: "linear-gradient(135deg, #f59e0b, #b45309)" }}>aws</span>;
    case "pg":
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#60a5fa" strokeWidth="1.9">
          <ellipse cx="12" cy="6" rx="7" ry="3" />
          <path d="M5 6v6c0 1.66 3.13 3 7 3s7-1.34 7-3V6" />
          <path d="M5 12v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6" />
        </svg>
      );
    case "flutter":
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="#38bdf8">
          <path d="M14.3 2L4 12.3l3.2 3.2L20.7 2h-6.4zm0 9.6L8.8 17l3.2 3.2 2.3 2.3h6.4l-5.5-5.5 5.5-5.4h-6.4z" />
        </svg>
      );
    case "next":
      return <span className="tech-glyph-tile" style={{ background: "linear-gradient(135deg, #1e293b, #020617)", border: "1px solid rgba(255,255,255,0.35)" }}>N</span>;
    case "node":
      return <span className="tech-glyph-tile" style={{ background: "linear-gradient(135deg, #10b981, #047857)" }}>JS</span>;
    case "csharp":
      return <span className="tech-glyph-tile" style={{ background: "linear-gradient(135deg, #8b5cf6, #5b21b6)" }}>C#</span>;
    case "supabase":
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="#10b981">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    default:
      return null;
  }
};

// Distributed cleanly along wide elliptical orbital lanes outside the holographic orb
const TECH_NODES = [
  { id: "react", label: "React", color: "#38bdf8", lat: 36, lon: 10 },
  { id: "ts", label: "TypeScript", color: "#60a5fa", lat: -30, lon: 48 },
  { id: "angular", label: "Angular", color: "#f43f5e", lat: 14, lon: 88 },
  { id: "dotnet", label: ".NET Core", color: "#a78bfa", lat: -18, lon: 128 },
  { id: "aws", label: "AWS", color: "#fbbf24", lat: 34, lon: 168 },
  { id: "pg", label: "PostgreSQL", color: "#38bdf8", lat: -36, lon: 208 },
  { id: "node", label: "Node.js", color: "#34d399", lat: 12, lon: 248 },
  { id: "supabase", label: "Supabase", color: "#10b981", lat: -14, lon: 288 },
  { id: "next", label: "Next.js", color: "#e2e8f0", lat: 34, lon: 324 },
  { id: "flutter", label: "Flutter", color: "#38bdf8", lat: -32, lon: 350 },
];

function createGlowSprite(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.25, "rgba(165,243,252,0.85)");
    grad.addColorStop(0.6, "rgba(103,232,249,0.2)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function sphericalVec(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = lonDeg * (Math.PI / 180);
  return new THREE.Vector3(
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

const OrbitingCore: React.FC<{
  accentColor: string;
  lowPower: boolean;
  spinOffset: number;
  badgeRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
}> = ({ accentColor, lowPower, spinOffset, badgeRefs }) => {
  const groupRef = useRef<THREE.Group>(null);
  const targetRot = useRef(0);
  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const glowTex = useMemo(() => createGlowSprite(), []);

  // Radius 3.05 keeps all badges floating cleanly around the 1.25 orb (never overlapping center)
  const nodeBaseVecs = useMemo(
    () => TECH_NODES.map((n) => sphericalVec(n.lat, n.lon, 3.05)),
    []
  );

  const orbitPoints1 = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pts.push([Math.cos(a) * 3.1, Math.sin(a) * 0.78, Math.sin(a) * 3.1]);
    }
    return pts;
  }, []);

  const orbitPoints2 = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pts.push([Math.cos(a) * 2.85, -Math.sin(a) * 1.15, Math.sin(a) * 2.85]);
    }
    return pts;
  }, []);

  // Multi-layered volumetric holographic particle orb (no opaque cartoon plastic sphere)
  const { shellPos, shellCol, innerDustPos } = useMemo(() => {
    const count = lowPower ? 380 : 1100;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c1 = new THREE.Color("#a5f3fc");
    const c2 = new THREE.Color(accentColor || "#67e8f9");
    const c3 = new THREE.Color("#ffffff");
    const goldenRatio = (1 + Math.sqrt(5)) / 2;

    for (let i = 0; i < count; i++) {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const r = 1.26 + (Math.random() - 0.5) * 0.08;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const mix = Math.random();
      const chosen = mix > 0.75 ? c3 : mix > 0.35 ? c1 : c2;
      col[i * 3] = chosen.r;
      col[i * 3 + 1] = chosen.g;
      col[i * 3 + 2] = chosen.b;
    }

    const innerCount = lowPower ? 80 : 240;
    const iPos = new Float32Array(innerCount * 3);
    for (let i = 0; i < innerCount; i++) {
      const r = Math.random() * 0.95;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      iPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      iPos[i * 3 + 1] = r * Math.cos(ph);
      iPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }

    return { shellPos: pos, shellCol: col, innerDustPos: iPos };
  }, [lowPower, accentColor]);

  useFrame(({ clock, camera, size }, delta) => {
    if (!groupRef.current) return;
    targetRot.current = THREE.MathUtils.lerp(
      targetRot.current,
      spinOffset,
      Math.min(delta, 0.05) * 4
    );
    groupRef.current.rotation.y = clock.getElapsedTime() * 0.14 + targetRot.current;
    groupRef.current.updateMatrixWorld();

    for (let i = 0; i < nodeBaseVecs.length; i++) {
      const el = badgeRefs.current[i];
      if (!el) continue;
      tempVec.copy(nodeBaseVecs[i]).applyMatrix4(groupRef.current.matrixWorld);
      const depthZ = tempVec.z;
      tempVec.project(camera);

      const x = (tempVec.x * 0.5 + 0.5) * size.width;
      const y = (-tempVec.y * 0.5 + 0.5) * size.height;
      const normDepth = THREE.MathUtils.clamp((depthZ + 3.2) / 6.4, 0, 1);
      const scale = 0.76 + normDepth * 0.32;
      const opacity = 0.42 + normDepth * 0.58;

      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(2);
      el.style.zIndex = String(Math.round(normDepth * 25));
    }
  });

  return (
    <group ref={groupRef}>
      {/* Translucent Glass Core with Environment Specular */}
      <mesh>
        <sphereGeometry args={[1.15, 36, 36]} />
        <meshPhysicalMaterial
          color="#081a2b"
          emissive={accentColor}
          emissiveIntensity={0.22}
          roughness={0.12}
          metalness={0.25}
          clearcoat={1}
          clearcoatRoughness={0.1}
          transparent
          opacity={0.42}
        />
      </mesh>

      {/* Delicate Holographic Filigree Lattice */}
      <mesh>
        <icosahedronGeometry args={[1.24, 2]} />
        <meshBasicMaterial color="#67e8f9" wireframe transparent opacity={0.15} />
      </mesh>

      {/* Volumetric Outer Particle Shell */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[shellPos, 3]} />
          <bufferAttribute attach="attributes-color" args={[shellCol, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.095}
          map={glowTex}
          vertexColors
          transparent
          opacity={0.92}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {/* Inner Volumetric Energy Dust */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[innerDustPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#ffffff"
          size={0.12}
          map={glowTex}
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      <Line points={orbitPoints1} color="#67e8f9" lineWidth={0.9} transparent opacity={0.35} />
      <Line points={orbitPoints2} color="#a78bfa" lineWidth={0.8} transparent opacity={0.25} />
    </group>
  );
};

export const TechSphere3D: React.FC<TechSphere3DProps> = ({ accentColor, lowPower = false }) => {
  const [spinOffset, setSpinOffset] = React.useState(0);
  const badgeRefs = useRef<(HTMLDivElement | null)[]>([]);

  return (
    <div className="tech-sphere-stage">
      <div className="tech-sphere-aura" />
      <button
        type="button"
        className="tech-sphere-nav prev"
        onClick={() => setSpinOffset((s) => s - 0.9)}
        aria-label="Rotate tech sphere left"
      >
        ‹
      </button>

      <div className="tech-sphere-canvas-wrap">
        <Canvas
          camera={{ position: [0, 0.35, 7.6], fov: 44 }}
          dpr={lowPower ? [1, 1] : [1, 1.75]}
          gl={{ antialias: !lowPower, alpha: true, powerPreference: "high-performance" }}
        >
          <Environment resolution={128}>
            <Lightformer form="ring" intensity={2} color="#a5f3fc" position={[0, 4, 4]} scale={5} />
            <Lightformer form="rect" intensity={1.5} color="#818cf8" position={[-4, -2, 3]} scale={4} />
          </Environment>
          <ambientLight intensity={0.6} />
          <pointLight position={[4, 4, 4]} intensity={1.5} color={accentColor} />
          <OrbitingCore
            accentColor={accentColor}
            lowPower={lowPower}
            spinOffset={spinOffset}
            badgeRefs={badgeRefs}
          />
          {!lowPower && (
            <EffectComposer multisampling={0}>
              <Bloom luminanceThreshold={0.35} mipmapBlur intensity={0.6} />
            </EffectComposer>
          )}
        </Canvas>

        {/* Center Emblem */}
        <div className="tech-core-center-badge tech-core-overlay" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#a5f3fc" strokeWidth="2.2">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
        </div>

        {/* Clean Borderless Floating Brand Icons (matching frame_04.jpg) */}
        <div className="tech-nodes-overlay" aria-label="Technical stack orbiting badges">
          {TECH_NODES.map((node, i) => (
            <div
              key={node.label}
              ref={(el) => {
                badgeRefs.current[i] = el;
              }}
              className="tech-orbit-float tech-orbit-projected"
              style={{ "--node-color": node.color } as React.CSSProperties}
            >
              <span className="tech-float-icon">{renderTechGlyph(node.id)}</span>
              <span className="tech-float-label">{node.label}</span>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="tech-sphere-nav next"
        onClick={() => setSpinOffset((s) => s + 0.9)}
        aria-label="Rotate tech sphere right"
      >
        ›
      </button>
    </div>
  );
};

export default TechSphere3D;
