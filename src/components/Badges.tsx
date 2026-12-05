"use client";

import React from "react";
import { CheckCircle2, HelpCircle, AlertTriangle, XCircle } from "lucide-react";

export function ScoreBadge({ score }: { score: number }) {
  const tone =
    score >= 80
      ? "bg-indigo-50 text-indigo-700 border-indigo-200"
      : score >= 65
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : score >= 50
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums ${tone}`}
    >
      {score}/100 Match
    </span>
  );
}

export function EmailStatusBadge({ status }: { status: string }) {
  if (status === "Verified") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="h-3 w-3" />
        Verified
      </span>
    );
  }
  if (status.startsWith("Publicly listed")) {
    return (
      <span
        title="Found publicly on official startup pages; not independently mailbox-verified"
        className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700"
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
        className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700"
      >
        <AlertTriangle className="h-3 w-3" />
        Inferred
      </span>
    );
  }
  if (status === "Invalid") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
        <XCircle className="h-3 w-3" />
        Invalid
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
      <HelpCircle className="h-3 w-3" />
      Unknown
    </span>
  );
}

export function OutreachStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Draft: "bg-slate-100 text-slate-700 border-slate-200",
    Reviewed: "bg-indigo-50 text-indigo-700 border-indigo-200",
    "Test Sent": "bg-violet-50 text-violet-700 border-violet-200",
    "Ready to Send": "bg-sky-50 text-sky-700 border-sky-200",
    Contacted: "bg-blue-50 text-blue-700 border-blue-200",
    Replied: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Follow-up Needed": "bg-amber-50 text-amber-700 border-amber-200",
    "Not Interested": "bg-rose-50 text-rose-700 border-rose-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        styles[status] || "bg-slate-100 text-slate-700 border-slate-200"
      }`}
    >
      {status}
    </span>
  );
}
