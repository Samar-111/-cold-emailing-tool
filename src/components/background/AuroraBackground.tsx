"use client";

import React from "react";
import type { BackgroundVariant } from "./MeshGradient";

export function AuroraBackground({ variant }: { variant: BackgroundVariant }) {
  const intensity =
    variant === "hero" || variant === "cta"
      ? "opacity-75"
      : variant === "dashboard" || variant === "minimal"
      ? "opacity-35"
      : "opacity-50";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${intensity}`}
    >
      {/* Layer 1: Lavender-Violet Aurora Ribbon */}
      <div
        className="animate-aurora-1 absolute -top-32 left-[-8%] h-[420px] w-[62%] rounded-full blur-3xl"
        style={{
          background:
            variant === "cta"
              ? "linear-gradient(115deg, rgba(139, 92, 246, 0.24), rgba(99, 102, 241, 0.16), transparent)"
              : "linear-gradient(115deg, rgba(167, 139, 250, 0.22), rgba(196, 181, 253, 0.14), transparent)",
        }}
      />

      {/* Layer 2: Pale Blue-Indigo Counter-Flowing Ribbon */}
      <div
        className="animate-aurora-2 absolute -top-24 right-[-10%] h-[400px] w-[58%] rounded-full blur-3xl"
        style={{
          background:
            "linear-gradient(245deg, rgba(147, 197, 253, 0.26), rgba(165, 180, 252, 0.16), transparent)",
        }}
      />

      {/* Layer 3: Soft Lower Ambient Veil */}
      <div
        className="animate-aurora-3 hidden sm:block absolute -bottom-32 left-[18%] h-[340px] w-[64%] rounded-full blur-3xl"
        style={{
          background:
            "linear-gradient(90deg, rgba(224, 231, 255, 0.28), rgba(237, 233, 254, 0.22), rgba(224, 242, 254, 0.22))",
        }}
      />
    </div>
  );
}
