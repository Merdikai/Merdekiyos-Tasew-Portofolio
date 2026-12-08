import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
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
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#38bdf8" strokeWidth="1.5">
          <circle cx="12" cy="12" r="2.2" fill="#38bdf8" />
          <ellipse cx="12" cy="12" rx="10" ry="4" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
        </svg>
      );
    case "ts":
      return <span className="tech-glyph-box" style={{ background: "#2563eb" }}>TS</span>;
    case "angular":
      return (
        <svg viewBox="0 0 24 24" width="20" height="20">
          <path d="M12 2L3 5.5L4.4 17.2L12 22L19.6 17.2L21 5.5L12 2Z" fill="#e11d48" />
          <path d="M12 5.2L7.2 16.5H9.1L10.1 14H13.9L14.9 16.5H16.8L12 5.2ZM10.8 12.2L12 9.1L13.2 12.2H10.8Z" fill="#ffffff" />
        </svg>
      );
    case "dotnet":
      return <span className="tech-glyph-box" style={{ background: "#6366f1" }}>.NET</span>;
    case "aws":
      return <span className="tech-glyph-box" style={{ background: "#d97706" }}>AWS</span>;
    case "pg":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#38bdf8" strokeWidth="1.8">
          <ellipse cx="12" cy="6" rx="7" ry="3" />
          <path d="M5 6v6c0 1.66 3.13 3 7 3s7-1.34 7-3V6" />
          <path d="M5 12v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6" />
        </svg>
      );
    case "flutter":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="#38bdf8">
          <path d="M14.3 2L4 12.3l3.2 3.2L20.7 2h-6.4zm0 9.6L8.8 17l3.2 3.2 2.3 2.3h6.4l-5.5-5.5 5.5-5.4h-6.4z" />
        </svg>
      );
    case "next":
      return <span className="tech-glyph-box" style={{ background: "#0f172a", border: "1px solid #94a3b8" }}>N</span>;
    case "node":
      return <span className="tech-glyph-box" style={{ background: "#059669" }}>Node</span>;
    case "csharp":
      return <span className="tech-glyph-box" style={{ background: "#7c3aed" }}>C#</span>;
    case "supabase":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="#10b981">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    default:
      return null;
  }
};

const TECH_NODES = [
  { id: "react", label: "React", color: "#38bdf8", lat: 24, lon: 15 },
  { id: "ts", label: "TypeScript", color: "#60a5fa", lat: 10, lon: 75 },
  { id: "angular", label: "Angular", color: "#f43f5e", lat: -14, lon: 135 },
  { id: "dotnet", label: ".NET Core", color: "#a78bfa", lat: 36, lon: 195 },
  { id: "aws", label: "AWS", color: "#fbbf24", lat: -20, lon: 255 },
  { id: "pg", label: "PostgreSQL", color: "#38bdf8", lat: -36, lon: 315 },
  { id: "node", label: "Node.js", color: "#34d399", lat: 46, lon: 105 },
  { id: "supabase", label: "Supabase", color: "#10b981", lat: -6, lon: 42 },
  { id: "next", label: "Next.js", color: "#e2e8f0", lat: -40, lon: 175 },
  { id: "flutter", label: "Flutter", color: "#38bdf8", lat: 20, lon: 290 },
  { id: "csharp", label: "C#", color: "#c084fc", lat: -24, lon: 92 },
];

function sphericalPos(latDeg: number, lonDeg: number, radius: number): [number, number, number] {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = lonDeg * (Math.PI / 180);
  return [
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

const OrbitingCore: React.FC<{ accentColor: string; lowPower: boolean; spinOffset: number }> = ({
  accentColor,
  lowPower,
  spinOffset,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const targetRot = useRef(0);

  const orbitPoints1 = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      pts.push([Math.cos(a) * 2.5, Math.sin(a) * 0.65, Math.sin(a) * 2.5]);
    }
    return pts;
  }, []);

  const orbitPoints2 = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      pts.push([Math.cos(a) * 2.3, -Math.sin(a) * 0.95, Math.sin(a) * 2.3]);
    }
    return pts;
  }, []);

  const shellParticles = useMemo(() => {
    const count = lowPower ? 200 : 540;
    const pos = new Float32Array(count * 3);
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < count; i++) {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const r = 1.26;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return pos;
  }, [lowPower]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    targetRot.current = THREE.MathUtils.lerp(targetRot.current, spinOffset, Math.min(delta, 0.05) * 4);
    groupRef.current.rotation.y = clock.getElapsedTime() * 0.16 + targetRot.current;
  });

  return (
    <group ref={groupRef}>
      {/* Central Holographic Sphere */}
      <mesh>
        <sphereGeometry args={[1.08, 28, 28]} />
        <meshStandardMaterial
          color="#0a1929"
          emissive={accentColor}
          emissiveIntensity={0.28}
          roughness={0.3}
          metalness={0.65}
          transparent
          opacity={0.9}
        />
      </mesh>

      <mesh>
        <icosahedronGeometry args={[1.3, 2]} />
        <meshBasicMaterial color={accentColor} wireframe transparent opacity={0.24} />
      </mesh>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[shellParticles, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#a5f3fc" size={0.045} transparent opacity={0.85} sizeAttenuation />
      </points>

      {/* Center Core Emblem */}
      <Html center style={{ pointerEvents: "none" }}>
        <div className="tech-core-center-badge">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#67e8f9" strokeWidth="2">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
        </div>
      </Html>

      <Line points={orbitPoints1} color={accentColor} lineWidth={1.1} transparent opacity={0.48} />
      <Line points={orbitPoints2} color="#a5f3fc" lineWidth={1} transparent opacity={0.28} />

      {TECH_NODES.map((node) => {
        const pos = sphericalPos(node.lat, node.lon, 2.4);
        return (
          <Html key={node.label} position={pos} center style={{ pointerEvents: "auto" }}>
            <div
              className="tech-orbit-node"
              style={{ "--node-color": node.color } as React.CSSProperties}
            >
              {renderTechGlyph(node.id)}
              <span>{node.label}</span>
            </div>
          </Html>
        );
      })}
    </group>
  );
};

export const TechSphere3D: React.FC<TechSphere3DProps> = ({ accentColor, lowPower = false }) => {
  const [spinOffset, setSpinOffset] = React.useState(0);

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
          camera={{ position: [0, 0.35, 6.2], fov: 44 }}
          dpr={lowPower ? [1, 1] : [1, 1.6]}
          gl={{ antialias: !lowPower, alpha: true, powerPreference: "high-performance" }}
        >
          <ambientLight intensity={0.75} />
          <pointLight position={[4, 4, 4]} intensity={1.6} color={accentColor} />
          <OrbitingCore accentColor={accentColor} lowPower={lowPower} spinOffset={spinOffset} />
        </Canvas>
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
