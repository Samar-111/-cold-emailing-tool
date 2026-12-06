"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnimatedBackground, GradientSectionBackground } from "@/components/background";
import { MotionButton, Reveal } from "@/components/motion";

export function FinalCTA() {
  function scrollToHowItWorks() {
    const el = document.getElementById("how-it-works");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section className="border-t border-indigo-100/70">
      <GradientSectionBackground variant="dashboard" className="px-4 py-16 sm:px-8 sm:py-24">
        <Reveal y={18}>
          <div className="fr-gradient-border mx-auto max-w-5xl rounded-[25px] p-[1.5px] shadow-[0_18px_50px_rgba(79,70,229,0.12)]">
            <div className="relative overflow-hidden rounded-3xl bg-white/92 px-6 py-16 text-center backdrop-blur-xs sm:px-14 sm:py-20">
              <AnimatedBackground variant="cta" />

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
                    className="rounded-xl border border-stone-200 bg-white/90 px-5 py-3.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-stone-100"
                  >
                    Explore how it works
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </GradientSectionBackground>
    </section>
  );
}
