"use client";

import React from "react";
import { CheckCircle2, HelpCircle, AlertTriangle, XCircle } from "lucide-react";

export function ScoreBadge({ score }: { score: number }) {
  const tone =
    score >= 80
      ? "bg-indigo-50/90 text-indigo-700 border-indigo-200/80"
      : score >= 65
      ? "bg-emerald-50/80 text-emerald-700 border-emerald-200/80"
      : score >= 50
      ? "bg-amber-50/80 text-amber-700 border-amber-200/80"
      : "bg-stone-100 text-zinc-600 border-stone-200";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums ${tone}`}
    >
      {score}% match
    </span>
  );
}

export function EmailStatusBadge({ status }: { status: string }) {
  if (status === "Verified") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
        <CheckCircle2 className="h-3 w-3" />
        Verified
      </span>
    );
  }
  if (status.startsWith("Publicly listed")) {
    return (
      <span
        title="Found publicly on official startup pages; not independently mailbox-verified"
        className="inline-flex items-center gap-1 rounded-full border border-sky-200/80 bg-sky-50/80 px-2.5 py-0.5 text-[11px] font-medium text-sky-700"
      >
        <CheckCircle2 className="h-3 w-3" />
        Publicly listed
      </span>
    );
  }
  if (status === "Inferred") {
    return (
      <span
        title="Pattern-inferred from company domain (not verified)"
        className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-amber-50/80 px-2.5 py-0.5 text-[11px] font-medium text-amber-700"
      >
        <AlertTriangle className="h-3 w-3" />
        Inferred
      </span>
    );
  }
  if (status === "Invalid") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200/80 bg-rose-50/80 px-2.5 py-0.5 text-[11px] font-medium text-rose-700">
        <XCircle className="h-3 w-3" />
        Invalid
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-100/80 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
      <HelpCircle className="h-3 w-3" />
      Unknown
    </span>
  );
}

export function OutreachStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Draft: "bg-stone-100 text-zinc-700 border-stone-200",
    Reviewed: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    "Test Sent": "bg-violet-50 text-violet-700 border-violet-200/80",
    "Ready to Send": "bg-sky-50 text-sky-700 border-sky-200/80",
    Contacted: "bg-blue-50 text-blue-700 border-blue-200/80",
    Replied: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    "Follow-up Needed": "bg-amber-50 text-amber-700 border-amber-200/80",
    "Not Interested": "bg-rose-50 text-rose-700 border-rose-200/80",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
        styles[status] || "bg-stone-100 text-zinc-700 border-stone-200"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-75" />
      {status}
    </span>
  );
}
