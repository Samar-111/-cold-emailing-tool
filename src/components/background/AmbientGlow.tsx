"use client";

import React from "react";
import type { BackgroundVariant } from "./MeshGradient";

export function AmbientGlow({
  variant = "hero",
  position = "center",
  className = "",
}: {
  variant?: BackgroundVariant;
  position?: "left" | "right" | "center" | "top";
  className?: string;
}) {
  const posClass =
    position === "left"
      ? "left-[8%] top-[18%]"
      : position === "right"
      ? "right-[8%] top-[20%]"
      : position === "top"
      ? "left-1/2 -translate-x-1/2 top-0"
      : "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2";

  const color =
    variant === "email"
      ? "radial-gradient(circle, rgba(196, 181, 253, 0.32), transparent 68%)"
      : variant === "discovery"
      ? "radial-gradient(circle, rgba(147, 197, 253, 0.3), transparent 68%)"
      : variant === "cta"
      ? "radial-gradient(circle, rgba(129, 140, 248, 0.34), transparent 66%)"
      : "radial-gradient(circle, rgba(199, 210, 254, 0.3), transparent 68%)";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute h-72 w-72 rounded-full blur-3xl sm:h-96 sm:w-96 ${posClass} ${className}`}
      style={{ background: color }}
    />
  );
}
