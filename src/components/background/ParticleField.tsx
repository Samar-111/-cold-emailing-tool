"use client";

import React from "react";
import type { BackgroundVariant } from "./MeshGradient";

const PARTICLES = [
  { top: "14%", left: "12%", delay: "0s", size: 3, mobile: true },
  { top: "24%", left: "84%", delay: "-3s", size: 2.5, mobile: true },
  { top: "68%", left: "18%", delay: "-6s", size: 2.5, mobile: true },
  { top: "76%", left: "78%", delay: "-9s", size: 3, mobile: true },
  { top: "38%", left: "48%", delay: "-4s", size: 2, mobile: false },
  { top: "52%", left: "8%", delay: "-11s", size: 2.5, mobile: false },
  { top: "18%", left: "62%", delay: "-7s", size: 2, mobile: false },
  { top: "82%", left: "44%", delay: "-13s", size: 2.5, mobile: false },
  { top: "45%", left: "91%", delay: "-2s", size: 2, mobile: false },
  { top: "60%", left: "68%", delay: "-14s", size: 2, mobile: false },
];

export function ParticleField({ variant }: { variant: BackgroundVariant }) {
  const showParticles = variant === "hero" || variant === "cta" || variant === "discovery";
  if (!showParticles) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className={`animate-particle absolute rounded-full bg-indigo-400/45 ${
            p.mobile ? "block" : "hidden md:block"
          }`}
          style={{
            top: p.top,
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: p.delay,
          }}
        />
      ))}

      {/* Subtle interconnected discovery constellation for Discovery variant */}
      {variant === "discovery" && (
        <svg
          className="hidden md:block absolute right-6 top-8 h-48 w-64 opacity-[0.18]"
          viewBox="0 0 240 180"
          fill="none"
        >
          <path
            d="M28 42L96 28L164 68L212 36M96 28L124 114L164 68M28 42L64 128L124 114L192 144"
            stroke="#4F46E5"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          {[
            [28, 42],
            [96, 28],
            [164, 68],
            [212, 36],
            [124, 114],
            [64, 128],
            [192, 144],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="3" fill="#4338CA" />
          ))}
        </svg>
      )}
    </div>
  );
}
