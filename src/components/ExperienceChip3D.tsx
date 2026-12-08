import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox, Float, Line } from "@react-three/drei";
import * as THREE from "three";

interface ExperienceChip3DProps {
  accentColor: string;
  lowPower?: boolean;
}

const CyberChipMesh: React.FC<{ accentColor: string; lowPower: boolean }> = ({
  accentColor,
  lowPower,
}) => {
  const chipRef = useRef<THREE.Group>(null);
  const rainRef = useRef<THREE.Points>(null);

  const rainCount = lowPower ? 120 : 320;
  const { rainPos, rainSpeeds } = useMemo(() => {
    const pos = new Float32Array(rainCount * 3);
    const spd = new Float32Array(rainCount);
    for (let i = 0; i < rainCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 5.2;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 4.6;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
      spd[i] = Math.random() * 0.025 + 0.012;
    }
    return { rainPos: pos, rainSpeeds: spd };
  }, [rainCount]);

  const circuitLines = useMemo<[number, number, number][][]>(
    () => [
      [[0, -0.35, 0], [1.4, -0.35, 0], [1.8, -0.35, 0.5]],
      [[0, -0.35, 0], [-1.4, -0.35, 0], [-1.8, -0.35, -0.5]],
      [[0, -0.35, 0], [0, -0.35, 1.4], [0.5, -0.35, 1.85]],
      [[0, -0.35, 0], [0, -0.35, -1.4], [-0.5, -0.35, -1.85]],
      [[0.4, -0.35, 0.4], [1.2, -0.35, 1.2]],
      [[-0.4, -0.35, -0.4], [-1.2, -0.35, -1.2]],
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (chipRef.current) {
      chipRef.current.rotation.y = -0.65 + Math.sin(t * 0.4) * 0.16;
    }
    if (rainRef.current) {
      const attr = rainRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < rainCount; i++) {
        arr[i * 3 + 1] += rainSpeeds[i];
        if (arr[i * 3 + 1] > 2.4) arr[i * 3 + 1] = -2.4;
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Vertical Streaming Data Matrix Particles */}
      <points ref={rainRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[rainPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#a5f3fc"
          size={0.055}
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {/* Glowing CPU Microchip & Circuit Traces */}
      <Float speed={1.6} rotationIntensity={0.12} floatIntensity={0.25}>
        <group ref={chipRef} rotation={[0.42, -0.65, 0]}>
          {/* Base Silicon Die */}
          <RoundedBox position={[0, -0.35, 0]} args={[1.65, 0.16, 1.65]} radius={0.08} smoothness={4}>
            <meshStandardMaterial
              color="#0d1e2e"
              emissive={accentColor}
              emissiveIntensity={0.22}
              metalness={0.75}
              roughness={0.22}
            />
          </RoundedBox>

          {/* Glowing Processor Core */}
          <RoundedBox position={[0, -0.2, 0]} args={[0.92, 0.18, 0.92]} radius={0.06} smoothness={4}>
            <meshStandardMaterial
              color="#1e3a5f"
              emissive="#67e8f9"
              emissiveIntensity={0.45}
              metalness={0.65}
              roughness={0.18}
            />
          </RoundedBox>

          {/* Circuit Traces */}
          {circuitLines.map((pts, i) => (
            <Line key={i} points={pts} color={accentColor} lineWidth={1.6} transparent opacity={0.75} />
          ))}

          {/* Floating Glass Data Modules */}
          <RoundedBox position={[-1.35, 0.65, 0.3]} args={[0.68, 0.5, 0.06]} radius={0.05}>
            <meshStandardMaterial color="#164e63" emissive="#67e8f9" emissiveIntensity={0.35} transparent opacity={0.82} />
          </RoundedBox>
          <RoundedBox position={[1.35, 0.55, -0.2]} args={[0.72, 0.46, 0.06]} radius={0.05}>
            <meshStandardMaterial color="#312e81" emissive="#818cf8" emissiveIntensity={0.35} transparent opacity={0.82} />
          </RoundedBox>
        </group>
      </Float>
    </group>
  );
};

export const ExperienceChip3D: React.FC<ExperienceChip3DProps> = ({
  accentColor,
  lowPower = false,
}) => {
  return (
    <div
      style={{
        width: "100%",
        height: "330px",
        borderRadius: "22px",
        overflow: "hidden",
        background: "radial-gradient(circle at 50% 50%, rgba(103, 232, 249, 0.1), rgba(7, 13, 20, 0.55) 75%)",
        border: "1px solid rgba(255, 255, 255, 0.09)",
      }}
    >
      <Canvas
        camera={{ position: [0, 0.6, 4.8], fov: 42 }}
        dpr={lowPower ? [1, 1] : [1, 1.6]}
        gl={{ alpha: true, antialias: !lowPower, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.8} />
        <pointLight position={[4, 5, 4]} intensity={1.7} color={accentColor} />
        <pointLight position={[-4, -2, 3]} intensity={1.0} color="#818cf8" />
        <CyberChipMesh accentColor={accentColor} lowPower={lowPower} />
      </Canvas>
    </div>
  );
};

export default ExperienceChip3D;
