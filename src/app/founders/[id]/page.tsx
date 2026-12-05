"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  Mail,
  MapPin,
  Building2,
  ShieldCheck,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { EmailStatusBadge, ScoreBadge } from "@/components/Badges";

interface FounderDetail {
  id: string;
  name: string;
  designation: string;
  background: string;
  education: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  sourceUrl: string;
  startup: {
    id: string;
    name: string;
    oneLiner: string | null;
    description: string;
    industry: string;
    subindustry: string | null;
    tags: string[];
    website: string | null;
    headquarters: string;
    foundedYear: number | null;
    stage: string | null;
    teamSize: number | null;
    careersPage: string | null;
    sourceUrl: string;
    founders: Array<{ id: string; name: string; designation: string }>;
  };
  sources: Array<{ id: string; sourceName: string; sourceUrl: string }>;
  emails: Array<{
    id: string;
    email: string | null;
    status: string;
    method: string;
    syntaxValid: boolean;
    mxValid: boolean;
    disposable: boolean;
    sourceUrl: string | null;
  }>;
  match: {
    totalScore: number;
    skillScore: number;
    domainScore: number;
    experienceScore: number;
    roleScore: number;
    locationStageScore: number;
    semanticScore: number;
    primaryConnection: string;
    reasons: string[];
    overlapFacts: {
      matchedSkills?: string[];
      matchedDomains?: string[];
      matchedProjects?: string[];
      matchedExperiences?: string[];
      locationMatch?: string | null;
    };
  } | null;
  saved: boolean;
}

export default function FounderProfilePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<FounderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [emailCheckNote, setEmailCheckNote] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/founders/${params.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.id]);

  async function toggleSave() {
    if (!data) return;
    await fetch(`/api/founders/${data.id}/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: data.saved ? "unsave" : "save" }),
    });
    setData({ ...data, saved: !data.saved });
  }

  async function handleGenerateEmail() {
    if (!data) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/emails/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ founderId: data.id, tone: "concise", createDraft: true }),
      });
      if (res.ok) {
        router.push(`/drafts?founderId=${data.id}`);
      }
    } finally {
      setGenerating(false);
    }
  }

  async function handleCheckEmail() {
    if (!data) return;
    setCheckingEmail(true);
    setEmailCheckNote(null);
    try {
      const res = await fetch(`/api/founders/${data.id}/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const out = await res.json();
      if (res.ok && out.report) {
        setEmailCheckNote(out.report.note);
        const refreshed = await fetch(`/api/founders/${data.id}`).then((r) => r.json());
        setData(refreshed);
      } else {
        setEmailCheckNote(out.error || "Could not check email.");
      }
    } finally {
      setCheckingEmail(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="h-32 animate-pulse rounded-xl bg-slate-200/70" />
        <div className="h-80 animate-pulse rounded-xl bg-slate-200/70" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-10 text-center">
        <p className="text-base font-semibold text-slate-900">Founder not found</p>
        <Link href="/discover" className="mt-3 inline-block text-sm text-indigo-600 hover:underline">
          Back to Discover Founders
        </Link>
      </div>
    );
  }

  const primaryEmail = data.emails[0];
  const scoreBars = data.match
    ? [
        { label: "Skill Compatibility", val: data.match.skillScore, max: 30 },
        { label: "Domain Alignment", val: data.match.domainScore, max: 25 },
        { label: "Projects & Experience", val: data.match.experienceScore, max: 20 },
        { label: "Role Relevance", val: data.match.roleScore, max: 15 },
        { label: "Location & Stage", val: data.match.locationStageScore, max: 10 },
      ]
    : [];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href="/discover"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Discover Founders
      </Link>

      {/* Header Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                {data.name}
              </h1>
              {data.match && <ScoreBadge score={data.match.totalScore} />}
              {data.match && (
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                  {data.match.primaryConnection}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {data.designation} at{" "}
              <span className="font-semibold text-slate-900">{data.startup.name}</span>
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                {data.startup.industry}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {data.startup.headquarters}
              </span>
              {data.startup.stage && (
                <span className="rounded bg-slate-100 px-2 py-0.5">{data.startup.stage}</span>
              )}
              {data.startup.foundedYear && <span>Founded {data.startup.foundedYear}</span>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={toggleSave}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium ${
                data.saved
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Bookmark className="h-4 w-4" fill={data.saved ? "currentColor" : "none"} />
              {data.saved ? "Saved" : "Save"}
            </button>
            <button
              onClick={handleGenerateEmail}
              disabled={generating}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Mail className="h-4 w-4" />
              {generating ? "Generating..." : "Generate Personalized Email"}
            </button>
          </div>
        </div>
      </div>

      {/* Why This Founder Is Relevant To You */}
      {data.match && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-indigo-950">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              Why this founder is relevant to you
            </h2>
            <span className="text-xs font-medium text-indigo-700">
              TF-IDF Similarity: {(data.match.semanticScore * 100).toFixed(1)}%
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2.5">
              {data.match.reasons.map((reason, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-indigo-100 bg-white p-3 text-xs leading-relaxed text-slate-700"
                >
                  {reason}
                </div>
              ))}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(data.match.overlapFacts.matchedSkills || []).map((sk) => (
                  <span
                    key={sk}
                    className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 border border-indigo-200"
                  >
                    Skill: {sk}
                  </span>
                ))}
                {(data.match.overlapFacts.matchedProjects || []).map((pr) => (
                  <span
                    key={pr}
                    className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 border border-emerald-200"
                  >
                    Project: {pr}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-indigo-100 bg-white p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Explainable Score Breakdown ({data.match.totalScore}/100)
              </div>
              {scoreBars.map((b) => (
                <div key={b.label}>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700">{b.label}</span>
                    <span className="font-semibold text-slate-900">
                      {b.val}/{b.max}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${Math.round((b.val / b.max) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Details Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Founder Background & Public Profile
          </h2>
          <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-line">
            {data.background}
          </p>
          <div className="text-xs text-slate-500">
            <span className="font-medium text-slate-700">Public Education:</span>{" "}
            {data.education || "Not separately structured (see founder bio above if mentioned)"}
          </div>

          <div className="flex flex-wrap gap-3 pt-2 text-xs">
            {data.linkedinUrl && (
              <a
                href={data.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-sky-700 hover:bg-slate-50"
              >
                Verified LinkedIn <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {data.twitterUrl && (
              <a
                href={data.twitterUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
              >
                Twitter / X <ExternalLink className="h-3 w-3" />
              </a>
            )}
            <a
              href={data.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
            >
              Source Directory <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {data.startup.founders.length > 1 && (
            <div className="border-t border-slate-100 pt-3">
              <div className="text-xs font-semibold text-slate-500">Co-Founders at {data.startup.name}</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {data.startup.founders
                  .filter((f) => f.id !== data.id)
                  .map((cf) => (
                    <Link
                      key={cf.id}
                      href={`/founders/${cf.id}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-200"
                    >
                      {cf.name} ({cf.designation})
                    </Link>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Company Overview & Email Verification */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h2 className="text-base font-semibold text-slate-900">
              Company Overview — {data.startup.name}
            </h2>
            <p className="text-sm leading-relaxed text-slate-700">{data.startup.description}</p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs">
              {data.startup.website && (
                <a
                  href={data.startup.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-indigo-700 hover:bg-slate-50"
                >
                  Official Website <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {data.startup.careersPage && (
                <a
                  href={data.startup.careersPage}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-emerald-700 hover:bg-slate-50"
                >
                  Careers / Jobs <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-base font-semibold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
                Email Discovery & Verification
              </h2>
              <EmailStatusBadge status={primaryEmail?.status || "Unknown"} />
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
              <div>
                <span className="font-medium text-slate-700">Address:</span>{" "}
                <span className="font-mono text-slate-900">
                  {primaryEmail?.email || "Not publicly available"}
                </span>
              </div>
              <div>
                <span className="font-medium text-slate-700">Method:</span>{" "}
                {primaryEmail?.method || "Not publicly available"}
              </div>
              <div>
                <span className="font-medium text-slate-700">Technical Checks:</span> Syntax{" "}
                {primaryEmail?.syntaxValid ? "Valid" : "N/A"} · Domain MX{" "}
                {primaryEmail?.mxValid ? "Resolved" : "Unverified"} · Disposable{" "}
                {primaryEmail?.disposable ? "Yes" : "No"}
              </div>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-500">
              Transparency notice: Inferred addresses are never presented as verified. Genuine
              mailbox existence cannot be guaranteed by syntax or MX checks alone without dedicated
              SMTP/commercial verification infrastructure.
            </p>

            {primaryEmail?.email && (
              <button
                onClick={handleCheckEmail}
                disabled={checkingEmail}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${checkingEmail ? "animate-spin" : ""}`} />
                {checkingEmail ? "Checking DNS MX..." : "Run Live Syntax & DNS MX Check"}
              </button>
            )}

            {emailCheckNote && (
              <div className="rounded-lg border border-sky-200 bg-sky-50 p-2.5 text-xs text-sky-900">
                {emailCheckNote}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
