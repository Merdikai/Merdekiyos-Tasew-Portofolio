import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox, Float, Line } from "@react-three/drei";
import * as THREE from "three";

export type ServiceIsoVariant = "cluster" | "server" | "devices" | "shield";

interface ServiceIso3DProps {
  variant: ServiceIsoVariant;
  accentColor: string;
  lowPower?: boolean;
}

const GlassPedestal: React.FC<{ accentColor: string }> = ({ accentColor }) => (
  <group position={[0, -0.75, 0]} rotation={[0.42, -0.58, 0]}>
    <RoundedBox args={[2.5, 0.14, 2.5]} radius={0.06} smoothness={4}>
      <meshPhysicalMaterial
        color="#122436"
        metalness={0.2}
        roughness={0.18}
        transmission={0.35}
        transparent
        opacity={0.78}
      />
    </RoundedBox>
    <mesh position={[0, 0.08, 0]}>
      <boxGeometry args={[2.35, 0.015, 2.35]} />
      <meshBasicMaterial color={accentColor} wireframe transparent opacity={0.25} />
    </mesh>
  </group>
);

const ClusterNodes: React.FC<{ accentColor: string }> = ({ accentColor }) => {
  const ref = useRef<THREE.Group>(null);
  const vertices = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(0.95, 0);
    const pos = geo.attributes.position;
    const unique: THREE.Vector3[] = [];
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(pos, i);
      if (!unique.some((u) => u.distanceTo(v) < 0.05)) unique.push(v);
    }
    return unique;
  }, []);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.38;
      ref.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.4) * 0.15;
    }
  });

  return (
    <group>
      <GlassPedestal accentColor={accentColor} />
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.35}>
        <group ref={ref} position={[0, 0.25, 0]}>
          <mesh>
            <icosahedronGeometry args={[0.95, 0]} />
            <meshBasicMaterial color="#a5f3fc" wireframe transparent opacity={0.55} />
          </mesh>
          <mesh>
            <icosahedronGeometry args={[0.48, 1]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={0.65}
              transparent
              opacity={0.7}
            />
          </mesh>
          {vertices.map((v, i) => (
            <mesh key={i} position={[v.x, v.y, v.z]}>
              <sphereGeometry args={[0.085, 14, 14]} />
              <meshStandardMaterial
                color="#e0f2fe"
                emissive={accentColor}
                emissiveIntensity={0.9}
                metalness={0.5}
                roughness={0.2}
              />
            </mesh>
          ))}
        </group>
      </Float>
    </group>
  );
};

const ServerStack: React.FC<{ accentColor: string }> = ({ accentColor }) => {
  const ref = useRef<THREE.Group>(null);
  const traces = useMemo<[number, number, number][][]>(
    () => [
      [[0, -0.45, 0], [0.95, -0.45, 0.4], [1.15, -0.45, 0.7]],
      [[0, -0.45, 0], [-0.95, -0.45, 0.4], [-1.15, -0.45, 0.65]],
      [[0, -0.45, 0], [0.55, -0.45, -0.85], [0.85, -0.45, -1.05]],
    ],
    []
  );

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = -0.58 + Math.sin(clock.getElapsedTime() * 0.5) * 0.14;
    }
  });

  return (
    <group>
      <GlassPedestal accentColor={accentColor} />
      <group ref={ref} position={[0, 0.12, 0]} rotation={[0.35, -0.58, 0]}>
        {[0, 0.36, 0.72].map((y, idx) => (
          <group key={idx} position={[0, y - 0.3, 0]}>
            <RoundedBox args={[1.3, 0.22, 1.3]} radius={0.05} smoothness={4}>
              <meshStandardMaterial
                color={idx === 2 ? "#1e3a5f" : "#112236"}
                emissive={accentColor}
                emissiveIntensity={0.18 + idx * 0.1}
                metalness={0.65}
                roughness={0.22}
              />
            </RoundedBox>
            <mesh position={[0.45, 0, 0.66]}>
              <sphereGeometry args={[0.04, 10, 10]} />
              <meshBasicMaterial color={idx === 1 ? "#c084fc" : "#67e8f9"} />
            </mesh>
          </group>
        ))}
        {traces.map((pts, i) => (
          <Line key={i} points={pts} color={accentColor} lineWidth={1.5} transparent opacity={0.7} />
        ))}
      </group>
    </group>
  );
};

const DevicesMockup: React.FC<{ accentColor: string }> = ({ accentColor }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = -0.5 + Math.sin(clock.getElapsedTime() * 0.45) * 0.14;
    }
  });

  return (
    <group>
      <GlassPedestal accentColor={accentColor} />
      <Float speed={1.8} rotationIntensity={0.15} floatIntensity={0.25}>
        <group ref={ref} position={[0, 0.1, 0]} rotation={[0.25, -0.5, 0]}>
          {/* Glass Phone / App Frame */}
          <RoundedBox args={[0.92, 1.55, 0.08]} radius={0.08} smoothness={4}>
            <meshStandardMaterial
              color="#0f2336"
              emissive={accentColor}
              emissiveIntensity={0.22}
              metalness={0.7}
              roughness={0.2}
            />
          </RoundedBox>
          {/* Floating UI Cards */}
          <RoundedBox position={[-0.78, 0.35, 0.25]} args={[0.62, 0.45, 0.05]} radius={0.05}>
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.35} transparent opacity={0.85} />
          </RoundedBox>
          <RoundedBox position={[0.78, 0.18, 0.28]} args={[0.65, 0.38, 0.05]} radius={0.05}>
            <meshStandardMaterial color="#a78bfa" emissive="#a78bfa" emissiveIntensity={0.35} transparent opacity={0.85} />
          </RoundedBox>
          <RoundedBox position={[0.68, -0.25, 0.22]} args={[0.55, 0.28, 0.05]} radius={0.05}>
            <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={0.35} transparent opacity={0.85} />
          </RoundedBox>
        </group>
      </Float>
    </group>
  );
};

const SecurityCore: React.FC<{ accentColor: string }> = ({ accentColor }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.42;
      ref.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.6) * 0.08;
    }
  });

  return (
    <group>
      <GlassPedestal accentColor={accentColor} />
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.3}>
        <group ref={ref} position={[0, 0.2, 0]}>
          <mesh>
            <octahedronGeometry args={[0.82, 0]} />
            <meshStandardMaterial
              color="#0e2a42"
              emissive={accentColor}
              emissiveIntensity={0.45}
              metalness={0.7}
              roughness={0.2}
              transparent
              opacity={0.86}
            />
          </mesh>
          <mesh>
            <octahedronGeometry args={[1.04, 0]} />
            <meshBasicMaterial color="#a5f3fc" wireframe transparent opacity={0.45} />
          </mesh>
        </group>
      </Float>
    </group>
  );
};

export const ServiceIso3D: React.FC<ServiceIso3DProps> = ({
  variant,
  accentColor,
  lowPower = false,
}) => {
  if (lowPower) return null;

  return (
    <div style={{ width: "100%", height: "160px", pointerEvents: "none" }}>
      <Canvas
        camera={{ position: [0, 0.35, 4.3], fov: 38 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.85} />
        <pointLight position={[3, 4, 4]} intensity={1.8} color={accentColor} />
        <pointLight position={[-3, -2, 3]} intensity={0.9} color="#a78bfa" />
        {variant === "cluster" && <ClusterNodes accentColor={accentColor} />}
        {variant === "server" && <ServerStack accentColor={accentColor} />}
        {variant === "devices" && <DevicesMockup accentColor={accentColor} />}
        {variant === "shield" && <SecurityCore accentColor={accentColor} />}
      </Canvas>
    </div>
  );
};

export default ServiceIso3D;
