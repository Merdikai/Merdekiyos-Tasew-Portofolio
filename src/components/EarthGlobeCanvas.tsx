import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Line } from "@react-three/drei";
import * as THREE from "three";
import "./EarthGlobeCanvas.css";

interface EarthGlobeProps {
  accentColor: string;
  lowPower?: boolean;
}

function latLonToVector3(lat: number, lon: number, r: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -(r * Math.sin(phi) * Math.cos(theta)),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

function createDotTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 48;
  canvas.height = 48;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(24, 24, 0, 24, 24, 24);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.42, "rgba(224, 242, 254, 0.85)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 48, 48);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const CONTINENTS: [number, number][][] = [
  // Africa
  [[-17, 15], [-16, 21], [-13, 28], [-6, 36], [5, 37], [11, 33], [24, 32], [32, 31], [35, 25], [40, 15], [43, 12], [51, 12], [49, 4], [41, -2], [40, -11], [35, -20], [33, -26], [28, -33], [20, -35], [15, -27], [12, -16], [12, -6], [9, 4], [2, 6], [-8, 5], [-14, 10], [-17, 15]],
  // Madagascar
  [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17], [44, -25]],
  // Europe
  [[-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [9, 57], [12, 58], [5, 61], [14, 68], [26, 71], [32, 69], [42, 67], [58, 68], [60, 56], [46, 46], [39, 44], [29, 41], [24, 38], [22, 37], [18, 40], [15, 38], [12, 42], [9, 44], [3, 42], [-5, 36], [-9, 37]],
  // UK & Ireland
  [[-6, 50], [-5, 55], [-6, 58], [-2, 58], [1, 53], [1, 51], [-6, 50]],
  // Arabian Peninsula
  [[34, 31], [36, 37], [44, 37], [49, 30], [56, 26], [59, 22], [54, 16], [44, 13], [40, 20], [34, 28], [34, 31]],
  // Asia Mainland
  [[45, 42], [58, 52], [62, 68], [75, 73], [105, 76], [135, 71], [168, 67], [176, 65], [160, 56], [142, 54], [136, 45], [128, 35], [122, 38], [120, 28], [114, 22], [108, 17], [109, 11], [104, 2], [98, 8], [96, 16], [90, 22], [82, 16], [77, 8], [72, 20], [67, 25], [58, 25], [50, 30], [45, 42]],
  // Japan
  [[130, 32], [136, 35], [141, 38], [145, 44], [140, 42], [134, 35], [130, 32]],
  // Indonesia
  [[96, 5], [105, -6], [114, -8], [118, 1], [110, 1], [96, 5]],
  // Australia
  [[114, -22], [122, -17], [131, -12], [136, -15], [142, -11], [146, -18], [153, -25], [151, -34], [146, -38], [138, -35], [129, -32], [116, -34], [114, -22]],
  // North America
  [[-168, 65], [-156, 71], [-132, 70], [-100, 72], [-80, 68], [-64, 60], [-55, 52], [-66, 44], [-74, 40], [-81, 31], [-80, 25], [-88, 29], [-97, 26], [-96, 19], [-88, 21], [-84, 10], [-78, 8], [-86, 11], [-94, 15], [-105, 20], [-112, 28], [-117, 32], [-124, 40], [-125, 49], [-136, 58], [-154, 57], [-164, 55], [-168, 65]],
  // Greenland
  [[-52, 60], [-42, 60], [-20, 72], [-28, 82], [-58, 81], [-68, 76], [-52, 60]],
  // South America
  [[-78, 10], [-70, 12], [-60, 8], [-50, 1], [-35, -6], [-38, -14], [-41, -22], [-48, -26], [-54, -34], [-63, -41], [-68, -54], [-74, -52], [-73, -40], [-71, -24], [-78, -12], [-81, -4], [-78, 10]],
];

function pointInPoly(x: number, y: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isLand(lat: number, lon: number): boolean {
  return CONTINENTS.some((poly) => pointInPoly(lon, lat, poly));
}

const GlobeMesh: React.FC<{
  accentColor: string;
  lowPower: boolean;
  onPinUpdate: (x: number, y: number, visible: boolean) => void;
}> = ({ accentColor, lowPower, onPinUpdate }) => {
  const pulseRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const colorObj = useMemo(() => new THREE.Color(accentColor || "#6366f1"), [accentColor]);
  const dotTex = useMemo(() => createDotTexture(), []);

  // Rotate slightly so Africa & East Africa face viewer initially
  const initialRotY = -2.25;
  // Addis Ababa, Ethiopia: 9.03 N, 38.74 E
  const addisPos = useMemo(() => latLonToVector3(9.03, 38.74, 1.54), []);

  const landGeo = useMemo(() => {
    const stepLat = lowPower ? 3.0 : 1.9;
    const stepLon = lowPower ? 3.0 : 1.9;
    const pts: number[] = [];

    for (let lat = -60; lat <= 78; lat += stepLat) {
      const cosLat = Math.max(0.25, Math.cos((lat * Math.PI) / 180));
      const adjStepLon = stepLon / cosLat;
      for (let lon = -180; lon < 180; lon += adjStepLon) {
        if (isLand(lat, lon)) {
          const v = latLonToVector3(lat, lon, 1.515);
          pts.push(v.x, v.y, v.z);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, [lowPower]);

  const arcs = useMemo(() => {
    const targets: [number, number][] = [
      [51.5, -0.12],  // London
      [40.71, -74.0], // New York
      [25.2, 55.27],  // Dubai
      [1.35, 103.82], // Singapore
    ];
    return targets.map(([tLat, tLon]) => {
      const end = latLonToVector3(tLat, tLon, 1.525);
      const mid = addisPos.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(2.05);
      const curve = new THREE.QuadraticBezierCurve3(addisPos, mid, end);
      return curve.getPoints(40).map((p) => [p.x, p.y, p.z] as [number, number, number]);
    });
  }, [addisPos]);

  const atmosphereMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(accentColor || "#6366f1") },
        },
        vertexShader: `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          varying vec3 vNormal;
          void main() {
            float intensity = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
            gl_FragColor = vec4(uColor, 1.0) * intensity * 0.75;
          }
        `,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
      }),
    [accentColor]
  );

  useFrame(({ clock, camera, size }) => {
    const t = clock.getElapsedTime();
    if (pulseRef.current) {
      const s = 1 + Math.sin(t * 2.4) * 0.25;
      pulseRef.current.scale.set(s, s, s);
    }

    if (groupRef.current) {
      groupRef.current.rotation.y = initialRotY + t * 0.06;
      groupRef.current.updateMatrixWorld();

      tempVec.copy(addisPos).applyMatrix4(groupRef.current.matrixWorld);
      const isFront = tempVec.clone().sub(camera.position).dot(tempVec.clone().normalize()) < 0.2;
      tempVec.project(camera);
      const rawX = (tempVec.x * 0.5 + 0.5) * size.width;
      const rawY = (-tempVec.y * 0.5 + 0.5) * size.height;
      const clampedX = THREE.MathUtils.clamp(rawX, 92, Math.max(92, size.width - 92));
      const clampedY = THREE.MathUtils.clamp(rawY, 34, Math.max(34, size.height - 58));
      onPinUpdate(clampedX, clampedY, isFront);
    }
  });

  return (
    <group ref={groupRef} rotation={[0.16, initialRotY, 0]}>
      {/* Deep matte slate interior core */}
      <mesh>
        <sphereGeometry args={[1.5, 36, 36]} />
        <meshStandardMaterial color="#060b14" roughness={0.92} metalness={0.12} />
      </mesh>

      {/* Architectural lat/lon wireframe meridian mesh */}
      <mesh>
        <sphereGeometry args={[1.504, 24, 16]} />
        <meshBasicMaterial color={colorObj} wireframe transparent opacity={0.11} />
      </mesh>

      {/* Crisp dotted continent matrix */}
      <points geometry={landGeo}>
        <pointsMaterial
          color="#cbd5e1"
          size={lowPower ? 0.036 : 0.028}
          map={dotTex}
          transparent
          opacity={0.9}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {/* Subtle Fresnel atmospheric halo */}
      <mesh material={atmosphereMat} scale={[1.13, 1.13, 1.13]}>
        <sphereGeometry args={[1.5, 32, 32]} />
      </mesh>

      {/* Orbital trajectory ring */}
      <mesh rotation={[Math.PI / 2.4, 0.25, 0]}>
        <torusGeometry args={[1.92, 0.004, 8, 96]} />
        <meshBasicMaterial color={colorObj} transparent opacity={0.32} />
      </mesh>

      {/* Subtle connection arcs from Addis Ababa */}
      {arcs.map((pts, idx) => (
        <Line key={idx} points={pts} color={accentColor} lineWidth={1} transparent opacity={0.4} />
      ))}

      {/* Addis Ababa, Ethiopia location beacon */}
      <group position={addisPos}>
        <mesh>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        <mesh ref={pulseRef}>
          <sphereGeometry args={[0.088, 16, 16]} />
          <meshBasicMaterial color="#34d399" transparent opacity={0.32} />
        </mesh>
      </group>
    </group>
  );
};

export const EarthGlobeCanvas: React.FC<EarthGlobeProps> = ({
  accentColor,
  lowPower = false,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0]?.isIntersecting ?? false);
      },
      { rootMargin: "240px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handlePinUpdate = (x: number, y: number, visible: boolean) => {
    const el = pinRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -140%)`;
    el.style.opacity = visible ? "1" : "0.22";
  };

  return (
    <div
      ref={wrapperRef}
      className="earth-globe-wrapper"
      aria-label="Interactive 3D wireframe Earth globe centered on Addis Ababa, Ethiopia"
    >
      <Canvas
        frameloop={isVisible ? "always" : "never"}
        camera={{ position: [0, 0.2, 4.5], fov: 42 }}
        dpr={lowPower ? [1, 1] : [1, 1.5]}
        gl={{ antialias: !lowPower, alpha: true, powerPreference: lowPower ? "low-power" : "high-performance" }}
      >
        <ambientLight intensity={0.75} />
        <pointLight position={[5, 4, 5]} intensity={1.2} color={accentColor} />
        <GlobeMesh
          accentColor={accentColor}
          lowPower={lowPower}
          onPinUpdate={handlePinUpdate}
        />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.06}
          rotateSpeed={0.6}
        />
      </Canvas>

      <div ref={pinRef} className="globe-pin-label globe-pin-projected">
        <span className="globe-pin-dot" />
        <span>Addis Ababa, Ethiopia</span>
      </div>

      <div className="earth-globe-caption">
        <span>Drag to rotate · UTC+3 (EAT) · Remote &amp; On-Site</span>
      </div>
    </div>
  );
};

export default EarthGlobeCanvas;
