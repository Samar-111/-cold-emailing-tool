"use client";

import React, { useEffect } from "react";
import { AmbientGlow } from "./AmbientGlow";
import { AuroraBackground } from "./AuroraBackground";
import { FloatingOrbs } from "./FloatingOrbs";
import { MeshGradient, type BackgroundVariant } from "./MeshGradient";
import { ParticleField } from "./ParticleField";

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
      {/* Layer 1: Base Warm Editorial Surface */}
      <div className="absolute inset-0 bg-[#FAF9F7]" />

      {/* Layer 2: Multi-speed Flowing Mesh Gradient */}
      <MeshGradient variant={variant} />

      {/* Layer 3: Layered Blurred Aurora Effects */}
      <AuroraBackground variant={variant} />

      {/* Layer 4: Targeted Radial Lighting */}
      {variant === "hero" && (
        <>
          <AmbientGlow variant="hero" position="left" />
          <AmbientGlow variant="hero" position="right" />
        </>
      )}
      {variant === "cta" && <AmbientGlow variant="cta" position="center" />}
      {(variant === "discovery" || variant === "email" || variant === "profile") && (
        <AmbientGlow variant={variant} position="top" />
      )}

      {/* Layer 5: Floating Light Orbs */}
      <FloatingOrbs variant={variant} />

      {/* Layer 6: Sparse Delicate Particle Motes */}
      <ParticleField variant={variant} />

      {/* Layer 7: Fine Grain / Noise Texture */}
      <div className="fr-noise-overlay absolute inset-0" />
    </div>
  );
}
