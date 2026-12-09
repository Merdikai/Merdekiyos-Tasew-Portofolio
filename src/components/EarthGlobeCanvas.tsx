import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Line, Environment, Lightformer } from "@react-three/drei";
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
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.28, "rgba(186,230,253,0.92)");
    grad.addColorStop(0.65, "rgba(56,189,248,0.25)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Detailed continent polygons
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

const CITY_CORRIDORS: [number, number][] = [
  // East Africa / Nile / Ethiopia
  [9.03, 38.74], [9.6, 41.86], [7.05, 38.47], [11.6, 37.39], [15.5, 32.55], [30.04, 31.23], [31.2, 29.9],
  [-1.29, 36.82], [0.35, 32.58], [-6.8, 39.28], [-15.38, 28.32], [-26.2, 28.04], [-33.92, 18.42],
  [6.52, 3.37], [5.6, -0.18], [14.7, -17.44], [33.57, -7.58], [36.8, 10.18],
  // Europe & Middle East
  [51.5, -0.12], [48.85, 2.35], [52.52, 13.4], [52.37, 4.9], [40.41, -3.7], [41.9, 12.49], [45.46, 9.19], [55.75, 37.61],
  [41.0, 28.97], [32.08, 34.78], [25.2, 55.27], [24.71, 46.67], [29.37, 47.97], [35.69, 51.39],
  // Asia & Americas
  [19.07, 72.87], [28.61, 77.2], [12.97, 77.59], [1.35, 103.82], [13.75, 100.5],
  [31.23, 121.47], [39.9, 116.4], [22.32, 114.17], [37.56, 126.97], [35.67, 139.65], [-33.86, 151.2],
  [40.71, -74.0], [37.77, -122.41], [41.88, -87.63], [34.05, -118.24], [43.65, -79.38], [19.43, -99.13],
  [-23.55, -46.63], [-34.6, -58.38], [-12.04, -77.04], [4.71, -74.07],
];

function pointInPoly(x: number, y: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isLand(lat: number, lon: number): boolean {
  return CONTINENTS.some((poly) => pointInPoly(lon, lat, poly));
}

// Create high-craft Earth color, emissive night-lights & roughness textures
function createEarthTextures() {
  const w = 1024;
  const h = 512;
  const colCanvas = document.createElement("canvas");
  colCanvas.width = w;
  colCanvas.height = h;
  const cCtx = colCanvas.getContext("2d");

  const emCanvas = document.createElement("canvas");
  emCanvas.width = w;
  emCanvas.height = h;
  const eCtx = emCanvas.getContext("2d");

  if (cCtx && eCtx) {
    // Rich deep satellite ocean gradient
    const oceanGrad = cCtx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.55);
    oceanGrad.addColorStop(0, "#0b243c");
    oceanGrad.addColorStop(0.6, "#061525");
    oceanGrad.addColorStop(1, "#030c17");
    cCtx.fillStyle = oceanGrad;
    cCtx.fillRect(0, 0, w, h);

    eCtx.fillStyle = "#000000";
    eCtx.fillRect(0, 0, w, h);

    // Subtle ocean grid
    cCtx.strokeStyle = "rgba(103, 232, 249, 0.07)";
    cCtx.lineWidth = 1;
    for (let x = 0; x <= w; x += w / 24) {
      cCtx.beginPath();
      cCtx.moveTo(x, 0);
      cCtx.lineTo(x, h);
      cCtx.stroke();
    }
    for (let y = 0; y <= h; y += h / 12) {
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      cCtx.lineTo(w, y);
      cCtx.stroke();
    }

    // Illuminated topographic landmass + luminous glowing cyan coastline
    cCtx.save();
    cCtx.shadowColor = "rgba(103, 232, 249, 0.7)";
    cCtx.shadowBlur = 10;
    cCtx.fillStyle = "#143b5c";
    cCtx.strokeStyle = "rgba(165, 243, 252, 0.72)";
    cCtx.lineWidth = 2;

    eCtx.save();
    eCtx.shadowColor = "rgba(56, 189, 248, 0.65)";
    eCtx.shadowBlur = 8;
    eCtx.strokeStyle = "rgba(103, 232, 249, 0.42)";
    eCtx.lineWidth = 1.6;

    for (const poly of CONTINENTS) {
      cCtx.beginPath();
      eCtx.beginPath();
      poly.forEach(([lon, lat], i) => {
        const px = ((lon + 180) / 360) * w;
        const py = ((90 - lat) / 180) * h;
        if (i === 0) {
          cCtx.moveTo(px, py);
          eCtx.moveTo(px, py);
        } else {
          cCtx.lineTo(px, py);
          eCtx.lineTo(px, py);
        }
      });
      cCtx.closePath();
      eCtx.closePath();
      cCtx.fill();
      cCtx.stroke();
      eCtx.stroke();
    }
    cCtx.restore();
    eCtx.restore();

    // NASA-style Night City-Light Constellations
    for (const [lat, lon] of CITY_CORRIDORS) {
      const cx = ((lon + 180) / 360) * w;
      const cy = ((90 - lat) / 180) * h;

      // Primary bright city cluster
      const g = eCtx.createRadialGradient(cx, cy, 0, cx, cy, 12);
      g.addColorStop(0, "rgba(255, 250, 220, 0.95)");
      g.addColorStop(0.35, "rgba(165, 243, 252, 0.55)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      eCtx.fillStyle = g;
      eCtx.beginPath();
      eCtx.arc(cx, cy, 12, 0, Math.PI * 2);
      eCtx.fill();

      // Secondary urban sprawl satellites
      for (let k = 0; k < 4; k++) {
        const sx = cx + (Math.random() - 0.5) * 18;
        const sy = cy + (Math.random() - 0.5) * 14;
        eCtx.fillStyle = "rgba(254, 243, 199, 0.65)";
        eCtx.fillRect(sx, sy, 1.8, 1.8);
      }
    }
  }

  const colorMap = new THREE.CanvasTexture(colCanvas);
  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  colorMap.needsUpdate = true;
  emissiveMap.needsUpdate = true;
  return { colorMap, emissiveMap };
}

const GlobeMesh: React.FC<{
  accentColor: string;
  lowPower: boolean;
  pinRef: React.RefObject<HTMLDivElement | null>;
}> = ({ accentColor, lowPower, pinRef }) => {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const dotTex = useMemo(() => createDotTexture(), []);
  const { colorMap, emissiveMap } = useMemo(() => createEarthTextures(), []);
  const addisPos = useMemo(() => latLonToVector3(9.03, 38.74, 1.54), []);
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  // Rotate Y so Addis Ababa (lon 38.74°E) starts dead-center facing camera (+Z)
  const initialRotY = useMemo(() => Math.atan2(-addisPos.x, addisPos.z), [addisPos]);

  const landGeo = useMemo(() => {
    const stepLat = lowPower ? 2.8 : 1.7;
    const stepLon = lowPower ? 2.8 : 1.7;
    const pts: number[] = [];

    for (let lat = -58; lat <= 80; lat += stepLat) {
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
      [51.5, -0.12],
      [37.77, -122.4],
      [25.2, 55.27],
      [35.67, 139.65],
      [-26.2, 28.04],
    ];
    return targets.map(([tLat, tLon]) => {
      const end = latLonToVector3(tLat, tLon, 1.525);
      const mid = addisPos.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(2.08);
      const curve = new THREE.QuadraticBezierCurve3(addisPos, mid, end);
      return curve.getPoints(42).map((p) => [p.x, p.y, p.z] as [number, number, number]);
    });
  }, [addisPos]);

  const atmosphereMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color("#67e8f9") },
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
            float intensity = pow(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.8);
            gl_FragColor = vec4(uColor, 1.0) * intensity * 1.15;
          }
        `,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  useFrame(({ clock, camera, size }) => {
    const t = clock.getElapsedTime();
    if (pulseRef.current) {
      const s = 1 + Math.sin(t * 3.0) * 0.32;
      pulseRef.current.scale.set(s, s, s);
    }

    // Gentle idle breathing sway keeping Africa & Addis Ababa centered unless user drags
    if (groupRef.current) {
      groupRef.current.rotation.y = initialRotY + Math.sin(t * 0.28) * 0.16;
      groupRef.current.updateMatrixWorld();
    }

    if (groupRef.current && pinRef.current) {
      tempVec.copy(addisPos).applyMatrix4(groupRef.current.matrixWorld);
      const isFront = tempVec.clone().sub(camera.position).dot(tempVec.clone().normalize()) < 0.25;
      tempVec.project(camera);
      const rawX = (tempVec.x * 0.5 + 0.5) * size.width;
      const rawY = (-tempVec.y * 0.5 + 0.5) * size.height;
      const clampedX = THREE.MathUtils.clamp(rawX, 96, Math.max(96, size.width - 96));
      const clampedY = THREE.MathUtils.clamp(rawY, 32, Math.max(32, size.height - 58));
      pinRef.current.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -140%)`;
      pinRef.current.style.opacity = isFront ? "1" : "0.28";
    }
  });

  return (
    <group ref={groupRef} rotation={[0.14, initialRotY, 0]}>
      {/* Realistic Topographic + Night-City-Lights Earth Sphere */}
      <mesh>
        <sphereGeometry args={[1.5, 48, 48]} />
        <meshPhysicalMaterial
          map={colorMap}
          emissiveMap={emissiveMap}
          emissive="#ffffff"
          emissiveIntensity={1.1}
          roughness={0.32}
          metalness={0.22}
          clearcoat={0.75}
          clearcoatRoughness={0.22}
        />
      </mesh>

      {/* Subtle Crisp Continent Point Overlay */}
      <points geometry={landGeo}>
        <pointsMaterial
          color="#a5f3fc"
          size={lowPower ? 0.04 : 0.03}
          map={dotTex}
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {/* Fresnel Atmosphere Rim Glow */}
      <mesh material={atmosphereMat} scale={[1.15, 1.15, 1.15]}>
        <sphereGeometry args={[1.5, 40, 40]} />
      </mesh>

      {/* Thin Orbital Ring */}
      <mesh rotation={[Math.PI / 2.35, 0.28, 0]}>
        <torusGeometry args={[1.95, 0.004, 8, 120]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.42} />
      </mesh>

      {arcs.map((pts, idx) => (
        <Line key={idx} points={pts} color="#a5f3fc" lineWidth={1.15} transparent opacity={0.55} />
      ))}

      {/* Addis Ababa, Ethiopia Beacon */}
      <group position={addisPos}>
        <mesh>
          <sphereGeometry args={[0.048, 16, 16]} />
          <meshBasicMaterial color="#67e8f9" />
        </mesh>
        <mesh ref={pulseRef}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshBasicMaterial color="#a5f3fc" transparent opacity={0.48} />
        </mesh>
      </group>
    </group>
  );
};

export const EarthGlobeCanvas: React.FC<EarthGlobeProps> = ({
  accentColor,
  lowPower = false,
}) => {
  const pinRef = useRef<HTMLDivElement>(null);

  return (
    <div className="earth-globe-wrapper" aria-label="Interactive 3D Globe centered on Addis Ababa, Ethiopia">
      <div className="earth-globe-glow" />
      <Canvas
        camera={{ position: [0, 0.18, 5.35], fov: 42 }}
        dpr={lowPower ? [1, 1] : [1, 1.75]}
        gl={{ antialias: !lowPower, alpha: true, powerPreference: "high-performance" }}
      >
        <Environment resolution={128}>
          <Lightformer form="circle" intensity={2.4} color="#a5f3fc" position={[4, 4, 5]} scale={6} />
          <Lightformer form="rect" intensity={1.2} color="#38bdf8" position={[-5, -2, 3]} scale={5} />
        </Environment>
        <ambientLight intensity={0.95} />
        <pointLight position={[5, 4, 5]} intensity={2.0} color="#a5f3fc" />
        <GlobeMesh accentColor={accentColor} lowPower={lowPower} pinRef={pinRef} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={false}
          rotateSpeed={0.65}
        />
      </Canvas>

      <div ref={pinRef} className="globe-pin-label globe-pin-projected">
        <span className="globe-pin-dot" />
        <span>Addis Ababa, Ethiopia</span>
      </div>

      <div className="earth-globe-caption">
        <span>Drag to rotate · UTC+3 (EAT) · Available Worldwide Remote</span>
      </div>
    </div>
  );
};

export default EarthGlobeCanvas;
