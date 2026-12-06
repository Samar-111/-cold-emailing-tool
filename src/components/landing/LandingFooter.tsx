"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ExternalLink, X } from "lucide-react";
import { AnimatedBackground } from "@/components/background";
import { MotionModal } from "@/components/motion";

export function LandingFooter() {
  const [policyOpen, setPolicyOpen] = useState<"privacy" | "terms" | null>(null);

  function scrollTo(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <footer className="relative overflow-hidden border-t border-indigo-100/80 px-4 py-14 sm:px-8">
      <AnimatedBackground variant="minimal" />
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col justify-between gap-10 md:flex-row">
        <div className="max-w-sm">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-700 text-white">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3 13V4.5C3 3.67 3.67 3 4.5 3H13M3 8.5H10.5M10.5 8.5L7.75 5.75M10.5 8.5L7.75 11.25"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-zinc-900">
              FounderReach AI
            </span>
          </Link>
          <p className="mt-3 text-xs leading-relaxed text-zinc-500">
            Discover Indian startup founders aligned with your background, understand why you
            match, and craft thoughtful introductions—without automated spam.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-10 text-xs sm:grid-cols-3">
          <div className="space-y-2.5">
            <div className="font-semibold text-zinc-900">Product</div>
            <ul className="space-y-2 text-zinc-600">
              <li>
                <button onClick={() => scrollTo("how-it-works")} className="hover:text-indigo-700">
                  How it works
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo("features")} className="hover:text-indigo-700">
                  Features
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollTo("why-founderreach")}
                  className="hover:text-indigo-700"
                >
                  Why FounderReach
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo("faq")} className="hover:text-indigo-700">
                  FAQ
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <div className="font-semibold text-zinc-900">Workspace</div>
            <ul className="space-y-2 text-zinc-600">
              <li>
                <Link href="/dashboard" className="hover:text-indigo-700">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/discover" className="hover:text-indigo-700">
                  Discover founders
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-indigo-700">
                  Get started
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-indigo-700">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <div className="font-semibold text-zinc-900">Project & Legal</div>
            <ul className="space-y-2 text-zinc-600">
              <li>
                <a
                  href="https://github.com/Samar-111/-cold-emailing-tool"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-indigo-700"
                >
                  GitHub <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <button onClick={() => setPolicyOpen("privacy")} className="hover:text-indigo-700">
                  Privacy
                </button>
              </li>
              <li>
                <button onClick={() => setPolicyOpen("terms")} className="hover:text-indigo-700">
                  Terms
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto mt-10 flex max-w-6xl flex-col justify-between gap-2 border-t border-indigo-100/70 pt-6 text-[11px] text-zinc-500 sm:flex-row">
        <span>FounderReach AI — Built for thoughtful one-to-one founder networking.</span>
        <span>All startup records include public source URLs and verification status labels.</span>
      </div>

      <MotionModal open={policyOpen !== null} onClose={() => setPolicyOpen(null)} maxWidth="max-w-md">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-zinc-900">
            {policyOpen === "privacy" ? "Privacy & Resume Data" : "Acceptable Use Terms"}
          </h3>
          <button onClick={() => setPolicyOpen(null)} className="text-zinc-400">
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-zinc-600">
          {policyOpen === "privacy"
            ? "Resumes uploaded inside FounderReach AI are parsed locally in your workspace and stored only in your configured database. Temporary upload files are deleted immediately after parsing, and no data is sent to paid third-party AI APIs."
            : "FounderReach AI is intended strictly for one-to-one personal networking and internship outreach. Automated bulk sending to startup founders is disabled by design—every generated message stays a draft for your manual review."}
        </p>
      </MotionModal>
    </footer>
  );
}
