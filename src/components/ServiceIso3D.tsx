import React from "react";
import "./ServiceIso3D.css";

export type ServiceIsoVariant = "cluster" | "server" | "devices" | "shield";

interface ServiceIso3DProps {
  variant: ServiceIsoVariant;
  accentColor?: string;
  lowPower?: boolean;
}

const ASSET_MAP: Record<ServiceIsoVariant, { src: string; alt: string }> = {
  server: {
    src: "/images/3d/service-web.jpg",
    alt: "3D Full-Stack Server & Database Stack",
  },
  cluster: {
    src: "/images/3d/service-saas.jpg",
    alt: "3D Multi-Tenant SaaS Network Cluster",
  },
  shield: {
    src: "/images/3d/service-security.jpg",
    alt: "3D Secure Backend & API Vault",
  },
  devices: {
    src: "/images/3d/service-mobile.jpg",
    alt: "3D Cross-Platform Mobile & UI Architecture",
  },
};

export const ServiceIso3D: React.FC<ServiceIso3DProps> = ({ variant }) => {
  const asset = ASSET_MAP[variant];

  return (
    <div className="service-studio-3d-wrap">
      <div className="service-studio-3d-glow" aria-hidden="true" />
      <img
        src={asset.src}
        alt={asset.alt}
        width="320"
        height="320"
        loading="lazy"
        className="service-studio-3d-img"
      />
    </div>
  );
};

export default ServiceIso3D;
