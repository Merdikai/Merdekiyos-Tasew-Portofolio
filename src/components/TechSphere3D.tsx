import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import "./TechSphere3D.css";

interface TechSphere3DProps {
  accentColor: string;
  lowPower?: boolean;
}

const TECH_COLUMNS = [
  {
    title: "Frontend Engineering",
    items: [
      { id: "react", label: "React" },
      { id: "ts", label: "TypeScript" },
      { id: "angular", label: "Angular" },
      { id: "next", label: "Next.js" },
      { id: "vite", label: "Vite" },
      { id: "tailwind", label: "Tailwind CSS" },
    ],
  },
  {
    title: "Backend & Systems",
    items: [
      { id: "node", label: "Node.js" },
      { id: "csharp", label: "C#" },
      { id: "dotnet", label: ".NET Core" },
      { id: "pg", label: "PostgreSQL" },
      { id: "supabase", label: "Supabase" },
      { id: "php", label: "PHP / MySQL" },
    ],
  },
  {
    title: "Mobile & Cloud DevOps",
    items: [
      { id: "flutter", label: "Flutter" },
      { id: "android", label: "Android" },
      { id: "rest", label: "REST APIs" },
      { id: "git", label: "Git & Actions" },
      { id: "aws", label: "AWS" },
      { id: "vercel", label: "Vercel" },
    ],
  },
];

const renderTechIcon = (id: string) => {
  switch (id) {
    case "react":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#38bdf8" strokeWidth="1.6">
          <circle cx="12" cy="12" r="2.2" fill="#38bdf8" />
          <ellipse cx="12" cy="12" rx="10" ry="4" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
        </svg>
      );
    case "ts":
      return <span className="ts-badge" style={{ background: "#2563eb" }}>TS</span>;
    case "angular":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path d="M12 2L3 5.5L4.4 17.2L12 22L19.6 17.2L21 5.5L12 2Z" fill="#e11d48" />
          <path d="M12 5.2L7.2 16.5H9.1L10.1 14H13.9L14.9 16.5H16.8L12 5.2ZM10.8 12.2L12 9.1L13.2 12.2H10.8Z" fill="#fff" />
        </svg>
      );
    case "next":
      return <span className="ts-badge" style={{ background: "#0f172a", border: "1px solid #64748b" }}>N</span>;
    case "vite":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="#a855f7">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case "tailwind":
      return <span className="ts-badge" style={{ background: "#0ea5e9" }}>TW</span>;
    case "node":
      return <span className="ts-badge" style={{ background: "#059669" }}>JS</span>;
    case "csharp":
      return <span className="ts-badge" style={{ background: "#7c3aed" }}>C#</span>;
    case "dotnet":
      return <span className="ts-badge" style={{ background: "#4f46e5" }}>.NET</span>;
    case "pg":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#60a5fa" strokeWidth="1.9">
          <ellipse cx="12" cy="6" rx="7" ry="3" />
          <path d="M5 6v6c0 1.66 3.13 3 7 3s7-1.34 7-3V6" />
          <path d="M5 12v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6" />
        </svg>
      );
    case "supabase":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="#10b981">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case "php":
      return <span className="ts-badge" style={{ background: "#6366f1" }}>PHP</span>;
    case "flutter":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="#38bdf8">
          <path d="M14.3 2L4 12.3l3.2 3.2L20.7 2h-6.4zm0 9.6L8.8 17l3.2 3.2 2.3 2.3h6.4l-5.5-5.5 5.5-5.4h-6.4z" />
        </svg>
      );
    case "android":
      return <span className="ts-badge" style={{ background: "#16a34a" }}>APK</span>;
    case "rest":
      return <span className="ts-badge" style={{ background: "#0284c7" }}>API</span>;
    case "git":
      return <span className="ts-badge" style={{ background: "#ea580c" }}>GIT</span>;
    case "aws":
      return <span className="ts-badge" style={{ background: "#d97706" }}>AWS</span>;
    case "vercel":
      return <span className="ts-badge" style={{ background: "#020617", border: "1px solid #94a3b8" }}>▲</span>;
    default:
      return null;
  }
};

function createNodeGlowTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(165,243,252,0.85)");
    g.addColorStop(0.6, "rgba(56,189,248,0.2)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
}

const GeodesicPolyhedron: React.FC<{ accentColor: string }> = ({ accentColor }) => {
  const groupRef = useRef<THREE.Group>(null);
  const glowTex = useMemo(() => createNodeGlowTex(), []);

  const { outerVerts, innerVerts } = useMemo(() => {
    const g1 = new THREE.IcosahedronGeometry(1.75, 1);
    const p1 = g1.attributes.position;
    const u1: number[] = [];
    const seen1: THREE.Vector3[] = [];
    for (let i = 0; i < p1.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(p1, i);
      if (!seen1.some((s) => s.distanceTo(v) < 0.05)) {
        seen1.push(v);
        u1.push(v.x, v.y, v.z);
      }
    }

    const g2 = new THREE.IcosahedronGeometry(0.95, 0);
    const p2 = g2.attributes.position;
    const u2: number[] = [];
    const seen2: THREE.Vector3[] = [];
    for (let i = 0; i < p2.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(p2, i);
      if (!seen2.some((s) => s.distanceTo(v) < 0.05)) {
        seen2.push(v);
        u2.push(v.x, v.y, v.z);
      }
    }

    return {
      outerVerts: new Float32Array(u1),
      innerVerts: new Float32Array(u2),
    };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.22;
      groupRef.current.rotation.x = Math.sin(t * 0.35) * 0.18;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Clean outer geodesic wireframe lattice */}
      <mesh>
        <icosahedronGeometry args={[1.75, 1]} />
        <meshBasicMaterial color="#67e8f9" wireframe transparent opacity={0.28} />
      </mesh>

      {/* Inner core wireframe */}
      <mesh>
        <icosahedronGeometry args={[0.95, 0]} />
        <meshBasicMaterial color={accentColor} wireframe transparent opacity={0.42} />
      </mesh>

      {/* Bright glowing node sprites at lattice vertices */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[outerVerts, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#a5f3fc"
          size={0.28}
          map={glowTex}
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[innerVerts, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#ffffff"
          size={0.32}
          map={glowTex}
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
};

export const TechSphere3D: React.FC<TechSphere3DProps> = ({ accentColor, lowPower = false }) => {
  return (
    <div className="video-tech-stack-split">
      {/* Left 62%: Clean 3-Column Pill Grid (exact video layout 00:03) */}
      <div className="video-tech-columns">
        {TECH_COLUMNS.map((col) => (
          <div key={col.title} className="video-tech-col">
            <h3 className="video-tech-col-title">{col.title}</h3>
            <div className="video-tech-pills-col">
              {col.items.map((item) => (
                <div key={item.label} className="video-tech-pill">
                  <span className="video-tech-pill-icon">{renderTechIcon(item.id)}</span>
                  <span className="video-tech-pill-label">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Right 38%: Clean Holographic 3D Geodesic Node Sphere */}
      <div className="video-tech-orb-panel" aria-hidden="true">
        <div className="tech-sphere-aura" />
        <Canvas
          camera={{ position: [0, 0, 5.2], fov: 42 }}
          dpr={lowPower ? [1, 1] : [1, 1.75]}
          gl={{ antialias: !lowPower, alpha: true, powerPreference: "high-performance" }}
        >
          <ambientLight intensity={0.7} />
          <GeodesicPolyhedron accentColor={accentColor} />
        </Canvas>
      </div>
    </div>
  );
};

export default TechSphere3D;
