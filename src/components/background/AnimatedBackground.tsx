"use client";

import React, { useEffect } from "react";
import { AmbientGlow } from "./AmbientGlow";
import { AuroraWaves } from "./AuroraWaves";
import { FloatingBlobs } from "./FloatingBlobs";
import { GradientMesh, type BackgroundVariant } from "./GradientMesh";
import { LightParticles } from "./LightParticles";

export function AnimatedBackground({
  variant = "dashboard",
  fixed = false,
  className = "",
}: {
  variant?: BackgroundVariant;
  fixed?: boolean;
  className?: string;
}) {
  useEffect(() => {
    function onVisibilityChange() {
      document.documentElement.classList.toggle("fr-tab-hidden", document.hidden);
    }
    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${
        fixed ? "fixed inset-0 z-0" : "absolute inset-0 z-0"
      } overflow-hidden ${className}`}
    >
      {/* Layer 1: Multi-Layer CSS Pseudo-Element Mesh Canvas */}
      <GradientMesh variant={variant} />

      {/* Layer 2: Flowing Aurora Ribbons & Horizontal/Diagonal Light Waves */}
      <AuroraWaves variant={variant} />

      {/* Layer 3: Morphing Organic Framer Motion Blobs */}
      <FloatingBlobs variant={variant} />

      {/* Layer 4: Pulsing Radial Glow & Sweeping Light Beams */}
      {variant === "hero" ? (
        <>
          <AmbientGlow variant="hero" position="left" />
          <AmbientGlow variant="hero" position="right" />
        </>
      ) : (
        <AmbientGlow variant={variant} position={variant === "profile" ? "left" : "top"} />
      )}

      {/* Layer 5: Multi-Depth Floating Glowing Light Particles */}
      <LightParticles variant={variant} />

      {/* Layer 6: Subtle Animated Film / Grain Depth Overlay */}
      <div className="fr-noise-animated absolute -inset-4" />
    </div>
  );
}
