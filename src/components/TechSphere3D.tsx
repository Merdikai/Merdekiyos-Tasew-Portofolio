import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import * as THREE from "three";
import "./TechSphere3D.css";

interface TechSphere3DProps {
  accentColor: string;
  lowPower?: boolean;
}

const TECH_NODES = [
  { label: "React", color: "#38bdf8", lat: 25, lon: 0 },
  { label: "TypeScript", color: "#60a5fa", lat: 12, lon: 65 },
  { label: "Angular", color: "#f43f5e", lat: -15, lon: 130 },
  { label: ".NET Core", color: "#a78bfa", lat: 38, lon: 195 },
  { label: "AWS", color: "#fbbf24", lat: -22, lon: 250 },
  { label: "PostgreSQL", color: "#38bdf8", lat: -38, lon: 310 },
  { label: "Node.js", color: "#34d399", lat: 48, lon: 95 },
  { label: "Supabase", color: "#10b981", lat: -8, lon: 35 },
  { label: "Next.js", color: "#e2e8f0", lat: -42, lon: 170 },
  { label: "Flutter", color: "#38bdf8", lat: 18, lon: 285 },
  { label: "C#", color: "#c084fc", lat: -26, lon: 85 },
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

  // Thin orbital ellipse points
  const orbitPoints1 = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      pts.push([Math.cos(a) * 2.45, Math.sin(a) * 0.65, Math.sin(a) * 2.45]);
    }
    return pts;
  }, []);

  const orbitPoints2 = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      pts.push([Math.cos(a) * 2.25, -Math.sin(a) * 0.95, Math.sin(a) * 2.25]);
    }
    return pts;
  }, []);

  const shellParticles = useMemo(() => {
    const count = lowPower ? 180 : 480;
    const pos = new Float32Array(count * 3);
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < count; i++) {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const r = 1.25;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return pos;
  }, [lowPower]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    targetRot.current = THREE.MathUtils.lerp(targetRot.current, spinOffset, Math.min(delta, 0.05) * 4);
    groupRef.current.rotation.y = clock.getElapsedTime() * 0.18 + targetRot.current;
  });

  return (
    <group ref={groupRef}>
      {/* Central Glowing Core */}
      <mesh>
        <sphereGeometry args={[1.05, 24, 24]} />
        <meshStandardMaterial
          color="#0a1929"
          emissive={accentColor}
          emissiveIntensity={0.25}
          roughness={0.35}
          metalness={0.6}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Geodesic Network Shell */}
      <mesh>
        <icosahedronGeometry args={[1.28, 2]} />
        <meshBasicMaterial color={accentColor} wireframe transparent opacity={0.28} />
      </mesh>

      {/* Particle Shell */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[shellParticles, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#a5f3fc" size={0.045} transparent opacity={0.8} sizeAttenuation />
      </points>

      {/* Center Core Monogram */}
      <Html center style={{ pointerEvents: "none" }}>
        <div className="tech-core-center-badge">MT</div>
      </Html>

      {/* Orbital Ellipses */}
      <Line points={orbitPoints1} color={accentColor} lineWidth={1} transparent opacity={0.45} />
      <Line points={orbitPoints2} color="#a5f3fc" lineWidth={1} transparent opacity={0.28} />

      {/* 3D Orbiting Tech Nodes */}
      {TECH_NODES.map((node) => {
        const pos = sphericalPos(node.lat, node.lon, 2.35);
        return (
          <Html key={node.label} position={pos} center style={{ pointerEvents: "auto" }}>
            <div
              className="tech-orbit-node"
              style={{ "--node-color": node.color } as React.CSSProperties}
            >
              <span className="tech-orbit-dot" />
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
          camera={{ position: [0, 0.4, 6.2], fov: 44 }}
          dpr={lowPower ? [1, 1] : [1, 1.6]}
          gl={{ antialias: !lowPower, alpha: true, powerPreference: "high-performance" }}
        >
          <ambientLight intensity={0.7} />
          <pointLight position={[4, 4, 4]} intensity={1.5} color={accentColor} />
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
