"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { GradientSectionBackground } from "@/components/background";
import { EASE_EDITORIAL, Reveal } from "@/components/motion";

const FAQS = [
  {
    q: "What is FounderReach AI?",
    a: "FounderReach AI is a cold-outreach workspace designed to help students and early-career engineers discover relevant Indian startup founders, understand why they align with their skills and projects, and draft thoughtful, factually grounded introductions.",
  },
  {
    q: "Who is this platform for?",
    a: "It is built for college students, recent graduates, and early-career software or AI engineers looking to connect with startup founders across India for internships, engineering roles, or mentorship conversations.",
  },
  {
    q: "How does founder matching work?",
    a: "Our matching engine scores every founder out of 100 across five transparent criteria: Skill compatibility (30%), Domain alignment (25%), Projects & Experience + TF-IDF cosine similarity (20%), Role fit (15%), and Location/Stage preferences (10%). Every match displays its exact score breakdown and overlap reasons.",
  },
  {
    q: "How does resume parsing work?",
    a: "When you upload a PDF, DOCX, or TXT resume in onboarding, FounderReach extracts text locally using pdfplumber/pypdf or mammoth/pdf-parse and maps detected education, skills, projects, and experience into an editable confirmation step. It never fabricates missing details.",
  },
  {
    q: "How are founder emails discovered?",
    a: "Emails are sourced transparently from official startup websites, contact pages, and public directories. When no public email is listed and a startup domain has valid DNS MX records, an address may be pattern-inferred and explicitly labeled 'Inferred'.",
  },
  {
    q: "Are founder email addresses verified?",
    a: "Publicly listed emails are labeled 'Publicly listed, not independently verified', and pattern-based addresses are always labeled 'Inferred'. Free technical checks verify syntax, disposable domains, and DNS MX routing, which do not guarantee individual mailbox deliverability without dedicated SMTP verification infrastructure.",
  },
  {
    q: "Does the platform send emails automatically?",
    a: "No. FounderReach AI never sends emails to actual founders automatically. Every generated message is a draft that you review, edit, and copy (or open via mailto:) yourself. An optional test-send preview exists strictly for sending to your own verified profile email if SMTP is configured.",
  },
  {
    q: "Is my resume information editable?",
    a: "Yes. Every extracted field—name, education, CGPA, skills, internships, projects, and career interests—can be edited anytime in My Profile, which immediately recalculates your founder match scores.",
  },
  {
    q: "Does FounderReach guarantee job opportunities?",
    a: "No. Cold outreach outcomes depend on founder availability, company hiring needs, and the quality of your background and message. FounderReach helps you research better targets and write clearer introductions, but cannot guarantee replies, interviews, or offers.",
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-20 border-t border-indigo-100/70">
      <GradientSectionBackground variant="profile" className="px-4 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-3xl">
        <Reveal y={14}>
          <div className="text-center">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-700">
              Frequently asked questions
            </span>
            <h2 className="font-editorial mt-3 text-3xl font-medium text-zinc-900 sm:text-4xl">
              Clear answers, no hype.
            </h2>
          </div>
        </Reveal>

        <div className="mt-12 divide-y divide-stone-200 rounded-2xl border border-stone-200/90 bg-white/92 px-6 shadow-xs backdrop-blur-xs">
          {FAQS.map((item, idx) => {
            const open = openIndex === idx;
            return (
              <div key={item.q} className="py-4 sm:py-5">
                <button
                  type="button"
                  onClick={() => setOpenIndex(open ? null : idx)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm font-semibold text-zinc-900 sm:text-[15px]">
                    {item.q}
                  </span>
                  <motion.span
                    animate={{ rotate: open ? 45 : 0 }}
                    transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-[#FAF9F7] text-zinc-600"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                      className="overflow-hidden"
                    >
                      <p className="pt-3 pr-8 text-xs leading-relaxed text-zinc-600 sm:text-sm">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
        </div>
      </GradientSectionBackground>
    </section>
  );
}
