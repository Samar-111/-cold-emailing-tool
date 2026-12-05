"use client";

import React from "react";
import { AnimatedBackground } from "./AnimatedBackground";
import type { BackgroundVariant } from "./MeshGradient";

export function GradientSectionBackground({
  variant = "minimal",
  children,
  className = "",
  decorativeDocumentShapes = false,
  decorativeAbstractShapes = false,
}: {
  variant?: BackgroundVariant;
  children: React.ReactNode;
  className?: string;
  decorativeDocumentShapes?: boolean;
  decorativeAbstractShapes?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <AnimatedBackground variant={variant} />

      {/* Subtle Document-Inspired Floating Frames (for Resume Upload section) */}
      {decorativeDocumentShapes && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden md:block"
        >
          <div className="animate-orb-a absolute top-10 right-[6%] h-24 w-20 rotate-6 rounded-xl border border-indigo-200/50 bg-white/40 backdrop-blur-[1px]" />
          <div className="animate-orb-b absolute bottom-8 left-[5%] h-20 w-16 -rotate-6 rounded-xl border border-stone-200/70 bg-white/40" />
        </div>
      )}

      {/* Subtle Floating Abstract Shapes (for Feature Showcase section) */}
      {decorativeAbstractShapes && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden md:block"
        >
          <div className="animate-orb-b absolute top-14 left-[4%] h-28 w-28 rounded-full border border-indigo-200/40 bg-indigo-50/25" />
          <div className="animate-orb-a absolute bottom-12 right-[4%] h-32 w-32 rotate-12 rounded-3xl border border-stone-200/60 bg-white/35" />
        </div>
      )}

      {/* Layer 8: Actual Interactive Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
