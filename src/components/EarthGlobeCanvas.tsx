import React, { useMemo, useRef } from "react";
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

const CONTINENTS: [number, number][][] = [
  [[-17, 15], [-16, 21], [-13, 28], [-6, 36], [5, 37], [11, 33], [24, 32], [32, 31], [35, 25], [40, 15], [43, 12], [51, 12], [49, 4], [41, -2], [40, -11], [35, -20], [33, -26], [28, -33], [20, -35], [15, -27], [12, -16], [12, -6], [9, 4], [2, 6], [-8, 5], [-14, 10], [-17, 15]],
  [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17], [44, -25]],
  [[-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [9, 57], [12, 58], [5, 61], [14, 68], [26, 71], [32, 69], [42, 67], [58, 68], [60, 56], [46, 46], [39, 44], [29, 41], [24, 38], [22, 37], [18, 40], [15, 38], [12, 42], [9, 44], [3, 42], [-5, 36], [-9, 37]],
  [[-6, 50], [-5, 55], [-6, 58], [-2, 58], [1, 53], [1, 51], [-6, 50]],
  [[34, 31], [36, 37], [44, 37], [49, 30], [56, 26], [59, 22], [54, 16], [44, 13], [40, 20], [34, 28], [34, 31]],
  [[45, 42], [58, 52], [62, 68], [75, 73], [105, 76], [135, 71], [168, 67], [176, 65], [160, 56], [142, 54], [136, 45], [128, 35], [122, 38], [120, 28], [114, 22], [108, 17], [109, 11], [104, 2], [98, 8], [96, 16], [90, 22], [82, 16], [77, 8], [72, 20], [67, 25], [58, 25], [50, 30], [45, 42]],
  [[130, 32], [136, 35], [141, 38], [145, 44], [140, 42], [134, 35], [130, 32]],
  [[96, 5], [105, -6], [114, -8], [118, 1], [110, 1], [96, 5]],
  [[114, -22], [122, -17], [131, -12], [136, -15], [142, -11], [146, -18], [153, -25], [151, -34], [146, -38], [138, -35], [129, -32], [116, -34], [114, -22]],
  [[-168, 65], [-156, 71], [-132, 70], [-100, 72], [-80, 68], [-64, 60], [-55, 52], [-66, 44], [-74, 40], [-81, 31], [-80, 25], [-88, 29], [-97, 26], [-96, 19], [-88, 21], [-84, 10], [-78, 8], [-86, 11], [-94, 15], [-105, 20], [-112, 28], [-117, 32], [-124, 40], [-125, 49], [-136, 58], [-154, 57], [-164, 55], [-168, 65]],
  [[-52, 60], [-42, 60], [-20, 72], [-28, 82], [-58, 81], [-68, 76], [-52, 60]],
  [[-78, 10], [-70, 12], [-60, 8], [-50, 1], [-35, -6], [-38, -14], [-41, -22], [-48, -26], [-54, -34], [-63, -41], [-68, -54], [-74, -52], [-73, -40], [-71, -24], [-78, -12], [-81, -4], [-78, 10]],
];

const CITY_LIGHTS: [number, number][] = [
  [9.03, 38.74], [30.04, 31.23], [-1.29, 36.82], [6.52, 3.37], [-26.2, 28.04],
  [51.5, -0.12], [48.85, 2.35], [52.52, 13.4], [40.41, -3.7], [41.9, 12.49],
  [25.2, 55.27], [24.71, 46.67], [19.07, 72.87], [28.61, 77.2], [1.35, 103.82],
  [31.23, 121.47], [39.9, 116.4], [35.67, 139.65], [-33.86, 151.2],
  [40.71, -74.0], [37.77, -122.41], [43.65, -79.38], [19.43, -99.13],
  [-23.55, -46.63], [-34.6, -58.38],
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

const GlobeMesh: React.FC<{
  accentColor: string;
  lowPower: boolean;
  pinRef: React.RefObject<HTMLDivElement | null>;
}> = ({ accentColor, lowPower, pinRef }) => {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const colorObj = useMemo(() => new THREE.Color(accentColor || "#67e8f9"), [accentColor]);
  const addisPos = useMemo(() => latLonToVector3(9.03, 38.74, 1.56), []);
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  const landGeo = useMemo(() => {
    const stepLat = lowPower ? 2.8 : 1.65;
    const stepLon = lowPower ? 2.8 : 1.65;
    const pts: number[] = [];

    for (let lat = -58; lat <= 80; lat += stepLat) {
      const cosLat = Math.max(0.25, Math.cos((lat * Math.PI) / 180));
      const adjStepLon = stepLon / cosLat;
      for (let lon = -180; lon < 180; lon += adjStepLon) {
        if (isLand(lat, lon)) {
          const v = latLonToVector3(lat, lon, 1.525);
          pts.push(v.x, v.y, v.z);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, [lowPower]);

  const cityGeo = useMemo(() => {
    const pts: number[] = [];
    for (const [lat, lon] of CITY_LIGHTS) {
      const v = latLonToVector3(lat, lon, 1.54);
      pts.push(v.x, v.y, v.z);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, []);

  const arcs = useMemo(() => {
    const targets: [number, number][] = [
      [51.5, -0.12],
      [37.77, -122.4],
      [25.2, 55.27],
      [35.67, 139.65],
    ];
    return targets.map(([tLat, tLon]) => {
      const end = latLonToVector3(tLat, tLon, 1.54);
      const mid = addisPos.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(2.12);
      const curve = new THREE.QuadraticBezierCurve3(addisPos, mid, end);
      return curve.getPoints(36).map((p) => [p.x, p.y, p.z] as [number, number, number]);
    });
  }, [addisPos]);

  const atmosphereMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(accentColor || "#67e8f9") },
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
            float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
            gl_FragColor = vec4(uColor, 1.0) * intensity * 0.9;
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
      const s = 1 + Math.sin(t * 3.0) * 0.28;
      pulseRef.current.scale.set(s, s, s);
    }

    // Project Addis Ababa beacon cleanly into 2D overlay without Drei <Html>
    if (groupRef.current && pinRef.current) {
      groupRef.current.updateMatrixWorld();
      tempVec.copy(addisPos).applyMatrix4(groupRef.current.matrixWorld);
      const isFront = tempVec.clone().sub(camera.position).dot(tempVec.clone().normalize()) < 0.25;
      tempVec.project(camera);
      const rawX = (tempVec.x * 0.5 + 0.5) * size.width;
      const rawY = (-tempVec.y * 0.5 + 0.5) * size.height;
      const clampedX = THREE.MathUtils.clamp(rawX, 92, Math.max(92, size.width - 92));
      const clampedY = THREE.MathUtils.clamp(rawY, 28, Math.max(28, size.height - 56));
      pinRef.current.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -135%)`;
      pinRef.current.style.opacity = isFront ? "1" : "0.22";
    }
  });

  return (
    <group ref={groupRef} rotation={[0.18, -2.25, 0]}>
      <mesh>
        <sphereGeometry args={[1.5, 42, 42]} />
        <meshStandardMaterial color="#040b13" roughness={0.85} metalness={0.2} />
      </mesh>

      <mesh>
        <sphereGeometry args={[1.505, 28, 18]} />
        <meshBasicMaterial color={colorObj} wireframe transparent opacity={0.055} />
      </mesh>

      <points geometry={landGeo}>
        <pointsMaterial
          color="#a5f3fc"
          size={lowPower ? 0.032 : 0.023}
          transparent
          opacity={0.88}
          sizeAttenuation
        />
      </points>

      <points geometry={cityGeo}>
        <pointsMaterial
          color="#ffffff"
          size={0.055}
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      <mesh material={atmosphereMat} scale={[1.15, 1.15, 1.15]}>
        <sphereGeometry args={[1.5, 36, 36]} />
      </mesh>

      <mesh rotation={[Math.PI / 2.4, 0.28, 0]}>
        <torusGeometry args={[1.95, 0.004, 8, 96]} />
        <meshBasicMaterial color={colorObj} transparent opacity={0.35} />
      </mesh>

      {arcs.map((pts, idx) => (
        <Line key={idx} points={pts} color="#67e8f9" lineWidth={1.1} transparent opacity={0.45} />
      ))}

      <group position={addisPos}>
        <mesh>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshBasicMaterial color="#67e8f9" />
        </mesh>
        <mesh ref={pulseRef}>
          <sphereGeometry args={[0.095, 16, 16]} />
          <meshBasicMaterial color="#a5f3fc" transparent opacity={0.38} />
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
        camera={{ position: [0, 0.25, 5.55], fov: 42 }}
        dpr={lowPower ? [1, 1] : [1, 1.75]}
        gl={{ antialias: !lowPower, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.65} />
        <pointLight position={[5, 4, 5]} intensity={1.3} color={accentColor} />
        <GlobeMesh accentColor={accentColor} lowPower={lowPower} pinRef={pinRef} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.5}
          rotateSpeed={0.65}
        />
      </Canvas>

      {/* Projected Pin Pill (Zero Drei <Html> unmount errors, crisp sizing) */}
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
