"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { MotionButton, Reveal } from "@/components/motion";

export function FinalCTA() {
  function scrollToHowItWorks() {
    const el = document.getElementById("how-it-works");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section className="px-4 pb-20 sm:px-8 sm:pb-28">
      <Reveal y={18}>
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-stone-200/90 bg-white px-6 py-16 text-center shadow-[0_12px_40px_rgba(15,23,42,0.04)] sm:px-14 sm:py-20">
          {/* Subtle Ambient Radial Glow */}
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.06, 1], opacity: [0.45, 0.65, 0.45] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-28 left-1/2 -z-0 h-72 w-96 -translate-x-1/2 rounded-full bg-indigo-100/70 blur-3xl"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <h2 className="font-editorial text-3xl font-medium leading-tight text-zinc-900 sm:text-5xl">
              Your next opportunity starts with one conversation.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-600 sm:text-base">
              Discover founders, find common ground, and make your introduction count.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/signup">
                <MotionButton className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-6 py-3.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700">
                  Get started for free
                  <ArrowRight className="h-4 w-4" />
                </MotionButton>
              </Link>
              <button
                type="button"
                onClick={scrollToHowItWorks}
                className="rounded-xl border border-stone-200 bg-[#FAF9F7] px-5 py-3.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-stone-100"
              >
                Explore how it works
              </button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
