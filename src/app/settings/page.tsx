"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, Cpu, Mail, Database, CheckCircle2, AlertTriangle } from "lucide-react";
import { AnimatedCounter, Reveal, StaggerContainer, StaggerItem } from "@/components/motion";

interface SettingsData {
  profileEmail: string | null;
  smtpConfigured: boolean;
  ollamaConfigured: boolean;
  ollamaOnline: boolean;
  ollamaModel: string;
  databaseStats: {
    startupCount: number;
    founderCount: number;
    publicEmailCount: number;
    inferredEmailCount: number;
    verifiedEmailCount: number;
  };
}

export default function SettingsPage() {
  const [data, setData] = useState<SettingsData | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  if (!data) {
    return (
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="h-44 animate-pulse rounded-2xl bg-stone-200/60" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <Reveal y={10}>
        <div>
          <h1 className="font-editorial text-3xl font-medium text-zinc-900 sm:text-4xl">
            Settings & verification
          </h1>
          <p className="mt-1.5 text-sm text-zinc-600">
            Transparent status of your local AI engine, own-email test send guard, and database
            verification audit.
          </p>
        </div>
      </Reveal>

      <StaggerContainer stagger={0.07} className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <StaggerItem>
          <div className="h-full rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
              <Cpu className="h-4 w-4 text-indigo-700" />
              AI & Email Generation Engine
            </div>
            <div className="rounded-xl border border-stone-200/80 bg-[#FAF9F7] p-4 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-zinc-700">Local Ollama ({data.ollamaModel})</span>
                {data.ollamaOnline ? (
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Connected
                  </span>
                ) : (
                  <span className="font-medium text-zinc-600">Deterministic Engine Active</span>
                )}
              </div>
              <p className="leading-relaxed text-zinc-500">
                When Ollama is unavailable, FounderReach uses its deterministic factual-grounding
                generator—requiring zero paid API keys.
              </p>
            </div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="h-full rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
              <Mail className="h-4 w-4 text-indigo-700" />
              Outreach Safety Guard
            </div>
            <div className="rounded-xl border border-stone-200/80 bg-[#FAF9F7] p-4 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-zinc-700">Own-Email SMTP Preview</span>
                {data.smtpConfigured ? (
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Configured
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                    <AlertTriangle className="h-3.5 w-3.5" /> Copy / mailto mode
                  </span>
                )}
              </div>
              <p className="leading-relaxed text-zinc-500">
                Permitted test recipient:{" "}
                <strong>{data.profileEmail || "Set in My profile"}</strong>. Automated delivery to
                real founders is disabled.
              </p>
            </div>
          </div>
        </StaggerItem>
      </StaggerContainer>

      <Reveal delay={0.08} y={14}>
        <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
            <Database className="h-4 w-4 text-indigo-700" />
            Database & Email Verification Audit
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { label: "Startups", value: data.databaseStats.startupCount },
              { label: "Founders", value: data.databaseStats.founderCount },
              { label: "Publicly listed", value: data.databaseStats.publicEmailCount },
              { label: "Inferred (MX)", value: data.databaseStats.inferredEmailCount },
              { label: "Mailbox verified", value: data.databaseStats.verifiedEmailCount },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-stone-200/80 bg-[#FAF9F7] p-3.5 text-center"
              >
                <div className="font-mono text-2xl font-medium text-zinc-900">
                  <AnimatedCounter value={stat.value} />
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-500">{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-stone-200/80 bg-[#FAF9F7] p-4 text-xs leading-relaxed text-zinc-600 space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-zinc-800">
              <ShieldCheck className="h-4 w-4 text-indigo-700" />
              Email verification & scaling methodology
            </div>
            <p>
              Public emails are extracted from official startup websites/directories and labeled{" "}
              <em>&ldquo;Publicly listed, not independently verified&rdquo;</em>. Domain pattern
              guesses are labeled <em>Inferred</em> only when DNS MX checks pass.
            </p>
            <p>
              Estimated cost per 1,000 founders: ~\$0 for public discovery and DNS MX lookups;
              commercial mailbox verification at scale typically ranges ~\$3–\$10 per 1,000 checks
              (estimated; documented in <code>docs/EMAIL_VERIFICATION.md</code>).
            </p>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
