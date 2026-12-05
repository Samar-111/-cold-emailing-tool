"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Reveal } from "@/components/motion";

const INDUSTRIES = [
  "AI & Machine Learning",
  "SaaS",
  "Fintech",
  "Healthtech",
  "Developer Tools",
  "B2B Technology",
  "Edtech",
  "Consumer Tech",
  "Climate Tech",
];

export function StartupMarquee() {
  const reduced = useReducedMotion();
  const track = [...INDUSTRIES, ...INDUSTRIES];

  return (
    <section className="border-y border-stone-200/80 bg-white py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <Reveal y={10}>
          <p className="text-center text-xs font-medium uppercase tracking-widest text-zinc-500">
            Built for people who want to build with India&apos;s next generation of startups.
          </p>
        </Reveal>
      </div>

      <div className="relative mt-6 overflow-hidden">
        {/* Soft Horizontal Edge Masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent sm:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent sm:w-28" />

        {reduced ? (
          <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-3 px-4">
            {INDUSTRIES.map((label) => (
              <span
                key={label}
                className="rounded-full border border-stone-200 bg-[#FAF9F7] px-4 py-1.5 text-xs font-medium text-zinc-700"
              >
                {label}
              </span>
            ))}
          </div>
        ) : (
          <motion.div
            className="flex w-max gap-4"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
          >
            {track.map((label, idx) => (
              <span
                key={`${label}-${idx}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-stone-200/90 bg-[#FAF9F7] px-5 py-2 text-xs font-medium tracking-tight text-zinc-700"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500/70" />
                {label}
              </span>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
