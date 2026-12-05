"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AnimatedCounter, EASE_EDITORIAL, SPRING_GENTLE } from "./motion";

const AVATAR_TONES = [
  "bg-[#EEF2FF] text-[#3730A3] border-[#E0E7FF]",
  "bg-[#F4F3EF] text-[#3F3F46] border-[#E7E5E4]",
  "bg-[#ECFDF5] text-[#065F46] border-[#D1FAE5]",
  "bg-[#F0F9FF] text-[#075985] border-[#E0F2FE]",
  "bg-[#FEF3C7]/70 text-[#92400E] border-[#FDE68A]",
];

function hashIndex(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) | 0;
  }
  return Math.abs(h) % AVATAR_TONES.length;
}

export function FounderAvatar({
  name,
  size = "md",
  className = "",
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const dims =
    size === "lg"
      ? "h-14 w-14 text-base"
      : size === "sm"
      ? "h-8 w-8 text-xs"
      : "h-10 w-10 text-xs";

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full border font-semibold tracking-tight transition-transform duration-200 group-hover:scale-105 ${dims} ${
        AVATAR_TONES[hashIndex(name)]
      } ${className}`}
    >
      {initials || "FR"}
    </div>
  );
}

export function StartupMonogram({
  name,
  size = "sm",
}: {
  name: string;
  size?: "xs" | "sm" | "md";
}) {
  const letter = name.trim().slice(0, 2).toUpperCase() || "ST";
  const dims =
    size === "md"
      ? "h-8 w-8 text-xs rounded-lg"
      : size === "xs"
      ? "h-5 w-5 text-[10px] rounded"
      : "h-6 w-6 text-[10px] rounded-md";

  return (
    <div
      className={`flex shrink-0 items-center justify-center border border-stone-200 bg-stone-100 font-semibold text-zinc-700 transition-colors group-hover:border-stone-300 ${dims}`}
    >
      {letter}
    </div>
  );
}

export function MatchRing({
  score,
  size = 44,
}: {
  score: number;
  size?: number;
}) {
  const reduced = useReducedMotion();
  const strokeWidth = 3;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  const strokeColor =
    score >= 80 ? "#4338CA" : score >= 65 ? "#059669" : "#D97706";

  return (
    <motion.div
      whileHover={reduced ? undefined : { scale: 1.06 }}
      transition={SPRING_GENTLE}
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      title={`${score}% match score`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E7E5E4"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={reduced ? { strokeDashoffset: offset } : { strokeDashoffset: circumference }}
          whileInView={{ strokeDashoffset: offset }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reduced ? 0 : 0.85, ease: EASE_EDITORIAL }}
        />
      </svg>
      <AnimatedCounter
        value={score}
        className="absolute font-mono text-[11px] font-semibold text-zinc-900"
      />
    </motion.div>
  );
}
