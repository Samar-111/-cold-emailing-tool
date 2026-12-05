"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, Cpu, Mail, Database, CheckCircle2, AlertTriangle } from "lucide-react";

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
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="h-40 animate-pulse rounded-xl bg-slate-200/70" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Settings, Verification & AI Configuration
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Transparent overview of local AI status, SMTP safety guards, and email verification
          methodology.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Cpu className="h-4 w-4 text-indigo-600" />
            AI & Email Generation Engine
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span>Local Ollama ({data.ollamaModel})</span>
              {data.ollamaOnline ? (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                  Deterministic Engine Active
                </span>
              )}
            </div>
            <p className="text-slate-500">
              When Ollama is not running, FounderReach AI automatically uses its deterministic
              factual-grounding template engine—requiring zero paid API keys.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Mail className="h-4 w-4 text-indigo-600" />
            Outreach Safety & Test Email Config
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span>Own-Email SMTP Test Send</span>
              {data.smtpConfigured ? (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Configured
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                  <AlertTriangle className="h-3.5 w-3.5" /> Not Configured (Copy / mailto mode)
                </span>
              )}
            </div>
            <p className="text-slate-500">
              Allowed test recipient: <strong>{data.profileEmail || "Set in My Profile"}</strong>.
              FounderReach AI strictly blocks automated sending to real founders.
            </p>
          </div>
        </div>
      </div>

      {/* Database & Email Verification Audit */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <Database className="h-4 w-4 text-indigo-600" />
          Dataset & Email Verification Audit
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {[
            { label: "Startups", value: data.databaseStats.startupCount },
            { label: "Founders", value: data.databaseStats.founderCount },
            { label: "Publicly Listed Emails", value: data.databaseStats.publicEmailCount },
            { label: "Inferred (MX Checked)", value: data.databaseStats.inferredEmailCount },
            { label: "Mailbox Verified", value: data.databaseStats.verifiedEmailCount },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center"
            >
              <div className="text-xl font-semibold text-slate-900">{stat.value}</div>
              <div className="mt-0.5 text-[11px] text-slate-500">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-slate-800">
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
            Email-Finding & Verification Methodology Summary
          </div>
          <p>
            1. <strong>Public Discovery (\$0):</strong> Official company websites, contact pages,
            and Y Combinator directory metadata are inspected first. Any listed contact is marked{" "}
            <em>&ldquo;Publicly listed, not independently verified&rdquo;</em>.
          </p>
          <p>
            2. <strong>Technical DNS/MX & Syntax Checks (\$0):</strong> Domains undergo live DNS MX
            lookup and disposable-domain checks. Pattern-inferred addresses (e.g.,{" "}
            <code>first@domain</code>) are explicitly tagged <em>Inferred</em> and never presented
            as verified.
          </p>
          <p>
            3. <strong>Scale Cost Estimate per 1,000 Founders:</strong> Public discovery + DNS/MX
            checks cost ~\$0 compute; commercial mailbox verification at scale typically ranges
            between ~\$3–\$10 per 1,000 checks depending on provider volume (estimated; see{" "}
            <code>docs/EMAIL_VERIFICATION.md</code>).
          </p>
        </div>
      </div>
    </div>
  );
}
