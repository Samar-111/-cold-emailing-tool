"use client";

import React from "react";
import { Reveal } from "@/components/motion";
import { ResumeUploadDemo } from "./ResumeUploadDemo";
import { FounderDiscoveryDemo } from "./FounderDiscoveryDemo";
import { FounderProfileDemo } from "./FounderProfileDemo";
import { EmailComposerDemo } from "./EmailComposerDemo";

const STEPS = [
  {
    number: "01",
    label: "Add your background",
    title: "Start with your story.",
    description:
      "Upload your resume and tell us what you're passionate about. FounderReach turns your experience into a profile that understands what you're looking for.",
    Demo: ResumeUploadDemo,
  },
  {
    number: "02",
    label: "Discover the right founders",
    title: "Meet people who have something in common with you.",
    description:
      "Explore Indian startups and discover founders whose work, interests, and companies align with your background.",
    Demo: FounderDiscoveryDemo,
  },
  {
    number: "03",
    label: "Understand the founder",
    title: "Know who you're reaching out to.",
    description:
      "Go beyond a name and company. Understand the founder's background, startup, experience, and the reasons they are relevant to your journey.",
    Demo: FounderProfileDemo,
  },
  {
    number: "04",
    label: "Write a personalized email",
    title: "Turn common ground into a conversation.",
    description:
      "Generate a thoughtful, personalized introduction based on genuine connections between your background and the founder's journey.",
    Demo: EmailComposerDemo,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 px-4 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal y={14}>
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-700">
              How FounderReach works
            </span>
            <h2 className="font-editorial mt-3 text-3xl font-medium text-zinc-900 sm:text-4xl">
              From resume to thoughtful introduction, in four transparent steps.
            </h2>
          </div>
        </Reveal>

        <div className="mt-16 space-y-24 sm:mt-20 sm:space-y-32">
          {STEPS.map((step, idx) => {
            const Demo = step.Demo;
            const reversed = idx % 2 === 1;
            return (
              <div
                key={step.number}
                className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14"
              >
                <Reveal
                  y={18}
                  className={`lg:col-span-5 ${reversed ? "lg:order-2" : "lg:order-1"}`}
                >
                  <div className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 shadow-2xs">
                    <span className="font-mono font-semibold text-indigo-700">{step.number}</span>
                    <span>{step.label}</span>
                  </div>
                  <h3 className="font-editorial mt-4 text-3xl font-medium leading-tight text-zinc-900 sm:text-[34px]">
                    {step.title}
                  </h3>
                  <p className="mt-4 text-[15px] leading-relaxed text-zinc-600">
                    {step.description}
                  </p>
                </Reveal>

                <Reveal
                  delay={0.08}
                  y={20}
                  className={`lg:col-span-7 ${reversed ? "lg:order-1" : "lg:order-2"}`}
                >
                  <Demo />
                </Reveal>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
