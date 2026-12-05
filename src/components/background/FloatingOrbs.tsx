"use client";

import React from "react";
import type { BackgroundVariant } from "./MeshGradient";

export function FloatingOrbs({ variant }: { variant: BackgroundVariant }) {
  const isQuiet = variant === "dashboard" || variant === "minimal";
  const orbOpacity = isQuiet ? "opacity-45" : "opacity-80";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${orbOpacity}`}
    >
      {/* Primary Lavender Light Orb */}
      <div
        className="animate-orb-a absolute top-12 left-[8%] h-56 w-56 rounded-full blur-3xl sm:h-72 sm:w-72"
        style={{
          background:
            "radial-gradient(circle, rgba(196, 181, 253, 0.36) 0%, rgba(224, 231, 255, 0.08) 65%, transparent 100%)",
        }}
      />

      {/* Secondary Pale Blue Orb */}
      <div
        className="animate-orb-b absolute top-1/3 right-[6%] h-64 w-64 rounded-full blur-3xl hidden sm:block"
        style={{
          background:
            "radial-gradient(circle, rgba(191, 219, 254, 0.38) 0%, rgba(224, 242, 254, 0.08) 65%, transparent 100%)",
        }}
      />

      {/* Deep Soft Indigo Orb (Hero / CTA / Discovery only) */}
      {(variant === "hero" || variant === "cta" || variant === "discovery") && (
        <div
          className="animate-orb-a absolute bottom-6 left-[42%] h-56 w-56 rounded-full blur-3xl hidden md:block"
          style={{
            animationDelay: "-7s",
            background:
              "radial-gradient(circle, rgba(165, 180, 252, 0.3) 0%, rgba(237, 233, 254, 0.06) 70%, transparent 100%)",
          }}
        />
      )}
    </div>
  );
}
