"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { EASE_EDITORIAL } from "@/components/motion";

const DEMO_SKILLS = [
  "Python",
  "TypeScript",
  "Next.js",
  "FastAPI",
  "PostgreSQL",
  "Docker",
  "RAG",
  "LangChain",
];

export function ProfileExtractionDemo({ ready }: { ready: boolean }) {
  return (
    <div className="mt-4 rounded-xl border border-stone-200/80 bg-white p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900">
          <Sparkles className="h-3.5 w-3.5 text-indigo-700" />
          What FounderReach understood
        </div>
        <span className="font-mono text-[10px] text-zinc-400">
          {ready ? "100% structured" : "Extracting..."}
        </span>
      </div>

      <motion.div
        initial={false}
        animate={{ opacity: ready ? 1 : 0.35, y: ready ? 0 : 4 }}
        transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
        className="mt-3 space-y-3 text-xs"
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-lg border border-stone-100 bg-[#FAF9F7] p-2.5">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Education
            </div>
            <div className="mt-0.5 font-medium text-zinc-900">B.Tech Computer Science & AI</div>
            <div className="text-[11px] text-zinc-500">Demo Institute · Class of 2027</div>
          </div>

          <div className="rounded-lg border border-stone-100 bg-[#FAF9F7] p-2.5">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Experience & Projects
            </div>
            <div className="mt-0.5 font-medium text-zinc-900">Full-Stack Intern · AI Web IDE</div>
            <div className="text-[11px] text-zinc-500">Triage Assistant · Voice Agent</div>
          </div>
        </div>

        <div>
          <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Technical skills
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {DEMO_SKILLS.map((skill, idx) => (
              <motion.span
                key={skill}
                initial={false}
                animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0.3, scale: 0.94 }}
                transition={{ duration: 0.2, delay: ready ? idx * 0.035 : 0 }}
                className="rounded-full border border-indigo-200/80 bg-indigo-50/70 px-2.5 py-0.5 text-[11px] font-medium text-indigo-800"
              >
                {skill}
              </motion.span>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-stone-100 bg-[#FAF9F7] p-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Career interests
          </div>
          <div className="mt-0.5 text-[11px] text-zinc-700">
            Backend Engineering · Generative AI · Developer Tools · Full-Stack Products
          </div>
        </div>
      </motion.div>
    </div>
  );
}
