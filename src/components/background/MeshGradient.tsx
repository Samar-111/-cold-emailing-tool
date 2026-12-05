"use client";

import React from "react";

export type BackgroundVariant =
  | "hero"
  | "discovery"
  | "profile"
  | "email"
  | "dashboard"
  | "minimal"
  | "cta";

const MESH_PALETTES: Record<
  BackgroundVariant,
  { topLeft: string; topRight: string; bottomCenter: string; opacity: string }
> = {
  hero: {
    topLeft: "radial-gradient(circle at 18% 18%, rgba(196, 181, 253, 0.42), transparent 56%)",
    topRight: "radial-gradient(circle at 82% 20%, rgba(191, 219, 254, 0.46), transparent 54%)",
    bottomCenter:
      "radial-gradient(circle at 52% 85%, rgba(224, 231, 255, 0.5), transparent 60%)",
    opacity: "opacity-100",
  },
  discovery: {
    topLeft: "radial-gradient(circle at 15% 25%, rgba(191, 219, 254, 0.42), transparent 55%)",
    topRight: "radial-gradient(circle at 86% 30%, rgba(199, 210, 254, 0.4), transparent 55%)",
    bottomCenter:
      "radial-gradient(circle at 48% 85%, rgba(224, 242, 254, 0.42), transparent 60%)",
    opacity: "opacity-90",
  },
  profile: {
    topLeft: "radial-gradient(circle at 22% 25%, rgba(231, 229, 228, 0.55), transparent 58%)",
    topRight: "radial-gradient(circle at 78% 28%, rgba(224, 231, 255, 0.36), transparent 56%)",
    bottomCenter:
      "radial-gradient(circle at 50% 80%, rgba(244, 243, 239, 0.65), transparent 60%)",
    opacity: "opacity-85",
  },
  email: {
    topLeft: "radial-gradient(circle at 20% 24%, rgba(221, 214, 254, 0.42), transparent 56%)",
    topRight: "radial-gradient(circle at 80% 35%, rgba(224, 231, 255, 0.4), transparent 55%)",
    bottomCenter:
      "radial-gradient(circle at 50% 85%, rgba(237, 233, 254, 0.38), transparent 60%)",
    opacity: "opacity-90",
  },
  dashboard: {
    topLeft: "radial-gradient(circle at 14% 12%, rgba(221, 214, 254, 0.28), transparent 52%)",
    topRight: "radial-gradient(circle at 86% 18%, rgba(219, 234, 254, 0.28), transparent 50%)",
    bottomCenter:
      "radial-gradient(circle at 52% 88%, rgba(224, 231, 255, 0.26), transparent 58%)",
    opacity: "opacity-90",
  },
  minimal: {
    topLeft: "radial-gradient(circle at 20% 20%, rgba(224, 231, 255, 0.24), transparent 55%)",
    topRight: "radial-gradient(circle at 80% 25%, rgba(226, 232, 240, 0.26), transparent 55%)",
    bottomCenter:
      "radial-gradient(circle at 50% 85%, rgba(237, 233, 254, 0.22), transparent 60%)",
    opacity: "opacity-80",
  },
  cta: {
    topLeft: "radial-gradient(circle at 22% 20%, rgba(167, 139, 250, 0.38), transparent 54%)",
    topRight: "radial-gradient(circle at 82% 26%, rgba(129, 140, 248, 0.36), transparent 54%)",
    bottomCenter:
      "radial-gradient(circle at 50% 80%, rgba(191, 219, 254, 0.44), transparent 60%)",
    opacity: "opacity-100",
  },
};

export function MeshGradient({ variant }: { variant: BackgroundVariant }) {
  const palette = MESH_PALETTES[variant];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${palette.opacity}`}
    >
      <div
        className="animate-aurora-1 absolute -inset-[12%]"
        style={{ background: palette.topLeft }}
      />
      <div
        className="animate-aurora-2 absolute -inset-[12%]"
        style={{ background: palette.topRight }}
      />
      <div
        className="animate-aurora-3 absolute -inset-[10%]"
        style={{ background: palette.bottomCenter }}
      />
    </div>
  );
}
