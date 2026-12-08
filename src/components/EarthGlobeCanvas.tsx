import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, Line } from "@react-three/drei";
import * as THREE from "three";
import "./EarthGlobeCanvas.css";

interface EarthGlobeProps {
  accentColor: string;
  lowPower?: boolean;
}

// Convert lat/lon (degrees) to 3D position on sphere of radius r
function latLonToVector3(lat: number, lon: number, r: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -(r * Math.sin(phi) * Math.cos(theta)),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

// Simplified continent polygons (lon, lat) so the dot-matrix Earth shows real continents
const CONTINENTS: [number, number][][] = [
  // Africa (with Horn of Africa / Ethiopia)
  [[-17, 15], [-13, 28], [-6, 36], [10, 37], [32, 31], [43, 12], [51, 12], [41, -2], [40, -15], [33, -26], [20, -35], [14, -22], [9, 4], [2, 6], [-8, 5], [-17, 15]],
  // Europe
  [[-9, 37], [-9, 43], [-2, 44], [-5, 49], [2, 51], [8, 54], [12, 58], [20, 65], [30, 70], [42, 67], [55, 55], [44, 43], [29, 41], [23, 38], [15, 38], [8, 44], [3, 42], [-5, 36], [-9, 37]],
  // Asia & Middle East
  [[27, 41], [36, 36], [35, 30], [44, 13], [59, 22], [67, 25], [77, 8], [88, 22], [98, 16], [104, 2], [109, 12], [120, 24], [122, 37], [130, 42], [142, 52], [160, 60], [175, 66], [140, 73], [100, 75], [68, 70], [58, 52], [44, 42], [27, 41]],
  // North America
  [[-168, 65], [-150, 70], [-125, 70], [-95, 72], [-78, 62], [-60, 52], [-66, 44], [-75, 35], [-81, 25], [-90, 29], [-97, 26], [-96, 19], [-84, 10], [-78, 8], [-92, 15], [-106, 20], [-114, 30], [-124, 40], [-125, 49], [-138, 58], [-156, 56], [-168, 65]],
  // South America
  [[-80, 10], [-70, 12], [-52, 5], [-35, -6], [-38, -14], [-46, -24], [-54, -34], [-65, -42], [-68, -54], [-74, -50], [-72, -35], [-70, -18], [-81, -5], [-80, 10]],
  // Australia
  [[114, -22], [128, -14], [142, -11], [153, -25], [149, -37], [138, -35], [125, -33], [115, -34], [114, -22]],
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

const GlobeMesh: React.FC<{ accentColor: string; lowPower: boolean }> = ({
  accentColor,
  lowPower,
}) => {
  const pulseRef = useRef<THREE.Mesh>(null);
  const colorObj = useMemo(() => new THREE.Color(accentColor || "#67e8f9"), [accentColor]);

  // Addis Ababa, Ethiopia: 9.03° N, 38.74° E
  const addisPos = useMemo(() => latLonToVector3(9.03, 38.74, 1.56), []);

  // Dotted continent point cloud
  const landGeo = useMemo(() => {
    const stepLat = lowPower ? 3.2 : 2.1;
    const stepLon = lowPower ? 3.2 : 2.1;
    const pts: number[] = [];

    for (let lat = -60; lat <= 75; lat += stepLat) {
      const cosLat = Math.max(0.25, Math.cos((lat * Math.PI) / 180));
      const adjStepLon = stepLon / cosLat;
      for (let lon = -180; lon < 180; lon += adjStepLon) {
        if (isLand(lat, lon)) {
          const v = latLonToVector3(lat, lon, 1.53);
          pts.push(v.x, v.y, v.z);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, [lowPower]);

  // Thin glowing connection arcs from Addis Ababa
  const arcs = useMemo(() => {
    const targets: [number, number][] = [
      [51.5, -0.12], // London
      [37.77, -122.4], // San Francisco
      [25.2, 55.27], // Dubai
    ];
    return targets.map(([tLat, tLon]) => {
      const end = latLonToVector3(tLat, tLon, 1.54);
      const mid = addisPos.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(2.15);
      const curve = new THREE.QuadraticBezierCurve3(addisPos, mid, end);
      return curve.getPoints(36).map((p) => [p.x, p.y, p.z] as [number, number, number]);
    });
  }, [addisPos]);

  // Fresnel atmosphere shader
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
            float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
            gl_FragColor = vec4(uColor, 1.0) * intensity * 0.85;
          }
        `,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
      }),
    [accentColor]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (pulseRef.current) {
      const s = 1 + Math.sin(t * 3.0) * 0.28;
      pulseRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group rotation={[0.18, -2.25, 0]}>
      {/* Deep dark ocean core */}
      <mesh>
        <sphereGeometry args={[1.5, 36, 36]} />
        <meshStandardMaterial color="#050c14" roughness={0.9} metalness={0.15} />
      </mesh>

      {/* Subtle lat/lon grid */}
      <mesh>
        <sphereGeometry args={[1.505, 24, 16]} />
        <meshBasicMaterial color={colorObj} wireframe transparent opacity={0.07} />
      </mesh>

      {/* Dotted Continents */}
      <points geometry={landGeo}>
        <pointsMaterial
          color="#a5f3fc"
          size={lowPower ? 0.036 : 0.028}
          transparent
          opacity={0.92}
          sizeAttenuation
        />
      </points>

      {/* Fresnel Atmospheric Rim Glow */}
      <mesh material={atmosphereMat} scale={[1.14, 1.14, 1.14]}>
        <sphereGeometry args={[1.5, 32, 32]} />
      </mesh>

      {/* Thin Orbital Ring */}
      <mesh rotation={[Math.PI / 2.4, 0.28, 0]}>
        <torusGeometry args={[1.95, 0.004, 8, 96]} />
        <meshBasicMaterial color={colorObj} transparent opacity={0.35} />
      </mesh>

      {/* Global Network Arcs */}
      {arcs.map((pts, idx) => (
        <Line key={idx} points={pts} color="#67e8f9" lineWidth={1.1} transparent opacity={0.45} />
      ))}

      {/* Addis Ababa, Ethiopia Beacon */}
      <group position={addisPos}>
        <mesh>
          <sphereGeometry args={[0.042, 16, 16]} />
          <meshBasicMaterial color="#67e8f9" />
        </mesh>
        <mesh ref={pulseRef}>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshBasicMaterial color="#a5f3fc" transparent opacity={0.35} />
        </mesh>
        <Html distanceFactor={6} position={[0.1, 0.12, 0]} style={{ pointerEvents: "none" }}>
          <div className="globe-pin-label">
            <span className="globe-pin-dot" />
            <span>Addis Ababa, Ethiopia</span>
          </div>
        </Html>
      </group>
    </group>
  );
};

export const EarthGlobeCanvas: React.FC<EarthGlobeProps> = ({
  accentColor,
  lowPower = false,
}) => {
  return (
    <div className="earth-globe-wrapper" aria-label="Interactive 3D Globe centered on Addis Ababa, Ethiopia">
      <div className="earth-globe-glow" />
      <Canvas
        camera={{ position: [0, 0.25, 4.35], fov: 42 }}
        dpr={lowPower ? [1, 1] : [1, 1.75]}
        gl={{ antialias: !lowPower, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.65} />
        <pointLight position={[5, 4, 5]} intensity={1.3} color={accentColor} />
        <GlobeMesh accentColor={accentColor} lowPower={lowPower} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.55}
          rotateSpeed={0.65}
        />
      </Canvas>
      <div className="earth-globe-caption">
        <span>Drag to rotate · UTC+3 (EAT) · Available Worldwide Remote</span>
      </div>
    </div>
  );
};

export default EarthGlobeCanvas;
