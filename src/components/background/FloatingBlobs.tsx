"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { BackgroundVariant } from "./GradientMesh";

interface BlobSpec {
  id: string;
  initialPos: string;
  sizeClass: string;
  gradient: string;
  xPath: number[];
  yPath: number[];
  scalePath: number[];
  rotatePath: number[];
  radii: string[];
  duration: number;
  mobileHide?: boolean;
}

function getBlobs(variant: BackgroundVariant): BlobSpec[] {
  const highEnergy = variant === "hero" || variant === "cta";
  const a = highEnergy ? 0.56 : variant === "discovery" || variant === "email" ? 0.46 : 0.38;

  return [
    {
      id: "lavender-violet",
      initialPos: "-top-12 -left-10 sm:top-6 sm:left-[4%]",
      sizeClass: "h-72 w-72 sm:h-96 sm:w-96",
      gradient: `radial-gradient(circle at 35% 35%, rgba(167, 139, 250, ${a}), rgba(139, 92, 246, ${
        a * 0.65
      }) 52%, transparent 80%)`,
      xPath: [0, 75, -35, 0],
      yPath: [0, 48, 95, 0],
      scalePath: [1, 1.18, 0.92, 1],
      rotatePath: [0, 22, -16, 0],
      radii: [
        "44% 56% 62% 38% / 48% 36% 64% 52%",
        "62% 38% 36% 64% / 36% 64% 40% 60%",
        "36% 64% 58% 42% / 62% 40% 58% 42%",
        "44% 56% 62% 38% / 48% 36% 64% 52%",
      ],
      duration: 11,
    },
    {
      id: "electric-blue-cyan",
      initialPos: "top-[18%] -right-12 sm:right-[4%]",
      sizeClass: "h-72 w-72 sm:h-[420px] sm:w-[420px]",
      gradient: `radial-gradient(circle at 60% 40%, rgba(56, 189, 248, ${a}), rgba(59, 130, 246, ${
        a * 0.7
      }) 54%, transparent 82%)`,
      xPath: [0, -85, 30, 0],
      yPath: [0, 68, -42, 0],
      scalePath: [1.05, 0.9, 1.2, 1.05],
      rotatePath: [0, -28, 18, 0],
      radii: [
        "58% 42% 38% 62% / 44% 62% 38% 56%",
        "38% 62% 60% 40% / 58% 38% 62% 42%",
        "64% 36% 44% 56% / 40% 56% 44% 60%",
        "58% 42% 38% 62% / 44% 62% 38% 56%",
      ],
      duration: 13,
    },
    {
      id: "indigo-horizon",
      initialPos: "bottom-[-6%] left-[24%]",
      sizeClass: "h-80 w-80 sm:h-96 sm:w-96",
      gradient: `radial-gradient(circle at 50% 50%, rgba(99, 102, 241, ${
        a * 0.9
      }), rgba(196, 181, 253, ${a * 0.55}) 58%, transparent 84%)`,
      xPath: [0, 90, -70, 0],
      yPath: [0, -56, 24, 0],
      scalePath: [0.96, 1.22, 1.02, 0.96],
      rotatePath: [0, 32, -20, 0],
      radii: [
        "50% 50% 42% 58% / 60% 40% 60% 40%",
        "34% 66% 64% 36% / 46% 62% 38% 54%",
        "60% 40% 34% 66% / 54% 36% 64% 46%",
        "50% 50% 42% 58% / 60% 40% 60% 40%",
      ],
      duration: 12,
      mobileHide: true,
    },
  ];
}

export function FloatingBlobs({ variant }: { variant: BackgroundVariant }) {
  const reduced = useReducedMotion();
  const blobs = getBlobs(variant);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {blobs.map((b) =>
        reduced ? (
          <div
            key={b.id}
            className={`absolute blur-3xl mix-blend-multiply ${b.initialPos} ${b.sizeClass} ${
              b.mobileHide ? "hidden md:block" : ""
            }`}
            style={{ background: b.gradient, borderRadius: b.radii[0] }}
          />
        ) : (
          <motion.div
            key={b.id}
            className={`absolute blur-2xl sm:blur-3xl mix-blend-multiply ${b.initialPos} ${b.sizeClass} ${
              b.mobileHide ? "hidden md:block" : ""
            }`}
            style={{ background: b.gradient, willChange: "transform, border-radius" }}
            animate={{
              x: b.xPath,
              y: b.yPath,
              scale: b.scalePath,
              rotate: b.rotatePath,
              borderRadius: b.radii,
            }}
            transition={{
              duration: b.duration,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        )
      )}
    </div>
  );
}
