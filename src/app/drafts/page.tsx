"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Mail,
  RefreshCw,
  Save,
  Copy,
  Check,
  CheckCircle2,
  ExternalLink,
  Send,
  AlertTriangle,
  Sparkles,
  Trash2,
} from "lucide-react";
import { EmailStatusBadge, OutreachStatusBadge, ScoreBadge } from "@/components/Badges";

interface DraftItem {
  id: string;
  founderId: string;
  subject: string;
  body: string;
  highlightedLine: string | null;
  factsUsed: string[];
  generationEngine: string;
  tone: string;
  reviewed: boolean;
  status: string;
  updatedAt: string;
  founder: {
    id: string;
    name: string;
    designation: string;
    background: string;
    linkedinUrl: string | null;
    companyName: string;
    industry: string;
    headquarters: string;
    website: string | null;
    email: string | null;
    emailStatus: string;
    matchScore: number;
    primaryConnection: string;
  };
}

function DraftsWorkspaceInner() {
  const searchParams = useSearchParams();
  const targetFounderId = searchParams.get("founderId");

  const [drafts, setDrafts] = useState<DraftItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [tone, setTone] = useState<"concise" | "technical" | "curious">("concise");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "info" | "error"; text: string } | null>(null);

  // Test send modal
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [ownEmail, setOwnEmail] = useState("");
  const [confirmOwn, setConfirmOwn] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);

  const loadDrafts = useCallback(async () => {
    setLoading(true);
    try {
      const [draftsRes, settingsRes] = await Promise.all([
        fetch("/api/emails/drafts"),
        fetch("/api/settings"),
      ]);
      const data = await draftsRes.json();
      const sData = await settingsRes.json();
      const list: DraftItem[] = data.drafts || [];
      setDrafts(list);
      if (sData?.profileEmail) setOwnEmail(sData.profileEmail);

      if (list.length > 0) {
        const matchByFounder = targetFounderId
          ? list.find((d) => d.founderId === targetFounderId)
          : null;
        const pick = matchByFounder || list[0];
        setSelectedId(pick.id);
        setSubject(pick.subject);
        setBody(pick.body);
        setTone((pick.tone as "concise" | "technical" | "curious") || "concise");
      }
    } finally {
      setLoading(false);
    }
  }, [targetFounderId]);

  useEffect(() => {
    loadDrafts();
  }, [loadDrafts]);

  const selected = drafts.find((d) => d.id === selectedId) || null;

  function selectDraft(d: DraftItem) {
    setSelectedId(d.id);
    setSubject(d.subject);
    setBody(d.body);
    setTone((d.tone as "concise" | "technical" | "curious") || "concise");
    setFeedback(null);
  }

  async function handleSave(markReviewed = false) {
    if (!selected) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/emails/drafts/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          body,
          reviewed: markReviewed ? true : selected.reviewed,
          status: markReviewed ? "Reviewed" : selected.status,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setDrafts((prev) =>
          prev.map((d) =>
            d.id === selected.id
              ? {
                  ...d,
                  subject: data.draft.subject,
                  body: data.draft.body,
                  reviewed: data.draft.reviewed,
                  status: data.draft.status,
                }
              : d
          )
        );
        setFeedback({
          type: "success",
          text: markReviewed ? "Draft marked as Reviewed and synced to Outreach Tracker." : "Draft saved.",
        });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleRegenerate() {
    if (!selected) return;
    setRegenerating(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/emails/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          founderId: selected.founderId,
          tone,
          createDraft: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.draft) {
        setSubject(data.draft.subject);
        setBody(data.draft.body);
        setDrafts((prev) =>
          prev.map((d) =>
            d.id === selected.id
              ? {
                  ...d,
                  subject: data.draft.subject,
                  body: data.draft.body,
                  highlightedLine: data.draft.highlightedLine,
                  factsUsed: data.draft.factsUsed,
                  generationEngine: data.draft.generationEngine,
                  tone,
                  reviewed: false,
                  status: "Draft",
                }
              : d
          )
        );
        setFeedback({
          type: "success",
          text: `Regenerated (${tone} tone) via ${data.generated.generationEngine} engine.`,
        });
      }
    } finally {
      setRegenerating(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/emails/drafts/${id}`, { method: "DELETE" });
    if (res.ok) {
      const next = drafts.filter((d) => d.id !== id);
      setDrafts(next);
      if (next.length > 0) {
        selectDraft(next[0]);
      } else {
        setSelectedId(null);
      }
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleTestSend(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !confirmOwn) return;
    setSendingTest(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/emails/test-send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draftId: selected.id,
          recipientEmail: ownEmail,
          confirmOwnEmail: true,
        }),
      });
      const data = await res.json();
      setTestModalOpen(false);
      setConfirmOwn(false);
      if (data.sent) {
        setFeedback({ type: "success", text: data.message });
        setDrafts((prev) =>
          prev.map((d) =>
            d.id === selected.id ? { ...d, status: "Test Sent", reviewed: true } : d
          )
        );
      } else {
        setFeedback({
          type: res.ok ? "info" : "error",
          text: data.message || data.error || "Test send was not performed.",
        });
      }
    } finally {
      setSendingTest(false);
    }
  }

  const wordCount = body.trim().split(/\s+/).filter(Boolean).length;
  const mailtoHref = selected?.founder.email
    ? `mailto:${encodeURIComponent(selected.founder.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    : null;

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="h-16 animate-pulse rounded-xl bg-slate-200/70" />
        <div className="h-[520px] animate-pulse rounded-xl bg-slate-200/70" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Email Drafts & Personalization Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review factually grounded cold emails, inspect the exact profile facts used, edit
            inline, or copy for manual outreach.
          </p>
        </div>
        <Link
          href="/discover"
          className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          + Generate for Another Founder
        </Link>
      </div>

      {feedback && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3.5 text-xs ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : feedback.type === "info"
              ? "border-sky-200 bg-sky-50 text-sky-900"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <span>{feedback.text}</span>
        </div>
      )}

      {drafts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Mail className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-base font-semibold text-slate-900">No email drafts yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Open Discover Founders and click Generate Email on any founder to create a tailored
            draft.
          </p>
          <Link
            href="/discover"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Go to Discover Founders
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Drafts Queue */}
          <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3 shadow-xs lg:col-span-3">
            <div className="px-2 py-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Saved Drafts ({drafts.length})
            </div>
            <div className="max-h-[560px] space-y-1.5 overflow-y-auto">
              {drafts.map((d) => {
                const active = d.id === selectedId;
                return (
                  <button
                    key={d.id}
                    onClick={() => selectDraft(d)}
                    className={`w-full rounded-lg border p-3 text-left transition-colors ${
                      active
                        ? "border-indigo-300 bg-indigo-50/70"
                        : "border-slate-100 bg-slate-50/60 hover:bg-slate-100/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-slate-900">
                        {d.founder.name}
                      </span>
                      <OutreachStatusBadge status={d.status} />
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-slate-600">
                      {d.founder.companyName} · {d.founder.industry}
                    </div>
                    <div className="mt-1 truncate text-[11px] text-slate-500">{d.subject}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center: Email Editor */}
          {selected && (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <select
                    value={tone}
                    onChange={(e) =>
                      setTone(e.target.value as "concise" | "technical" | "curious")
                    }
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700"
                  >
                    <option value="concise">Tone: Concise</option>
                    <option value="technical">Tone: Technical</option>
                    <option value="curious">Tone: Founder Journey</option>
                  </select>
                  <button
                    onClick={handleRegenerate}
                    disabled={regenerating}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? "animate-spin" : ""}`} />
                    {regenerating ? "Regenerating..." : "Regenerate"}
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span
                    className={`rounded px-2 py-0.5 font-medium ${
                      wordCount >= 75 && wordCount <= 135
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {wordCount} words
                  </span>
                  <button
                    onClick={() => handleDelete(selected.id)}
                    className="rounded p-1 text-slate-400 hover:text-rose-600"
                    title="Delete draft"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Subject</label>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Email Body</label>
                <textarea
                  rows={10}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm leading-relaxed text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {selected.highlightedLine && (
                <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-3 text-xs">
                  <div className="flex items-center gap-1 font-semibold text-indigo-800">
                    <Sparkles className="h-3.5 w-3.5" />
                    Personalized Connection Sentence
                  </div>
                  <p className="mt-1 text-indigo-950">{selected.highlightedLine}</p>
                </div>
              )}

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Grounded Facts Used
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {selected.factsUsed.map((fact, idx) => (
                    <span
                      key={idx}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] text-slate-700"
                    >
                      {fact}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleSave(false)}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Save className="h-3.5 w-3.5" /> Save Draft
                  </button>
                  <button
                    onClick={() => handleSave(true)}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mark Reviewed
                  </button>
                  <button
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied!" : "Copy Email"}
                  </button>
                  {mailtoHref && (
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Open mailto: <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <button
                  onClick={() => setTestModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  <Send className="h-3.5 w-3.5" /> Test Send to Self
                </button>
              </div>
            </div>
          )}

          {/* Right: Founder Context */}
          {selected && (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Founder Context</h2>
                <ScoreBadge score={selected.founder.matchScore} />
              </div>

              <div>
                <Link
                  href={`/founders/${selected.founder.id}`}
                  className="text-base font-semibold text-indigo-700 hover:underline"
                >
                  {selected.founder.name}
                </Link>
                <div className="text-xs text-slate-600">
                  {selected.founder.designation} · {selected.founder.companyName}
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {selected.founder.industry} · {selected.founder.headquarters}
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-700">Email Status</span>
                  <EmailStatusBadge status={selected.founder.emailStatus} />
                </div>
                <div className="font-mono text-[11px] text-slate-700 break-all">
                  {selected.founder.email || "Not publicly available"}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-700">Background</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {selected.founder.background}
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-2 text-xs">
                <Link
                  href={`/founders/${selected.founder.id}`}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-center font-medium text-slate-700 hover:bg-slate-50"
                >
                  Full Founder Profile
                </Link>
                {selected.founder.linkedinUrl && (
                  <a
                    href={selected.founder.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-sky-700 hover:bg-slate-50"
                  >
                    LinkedIn <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Test Send Confirmation Modal */}
      {testModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center gap-2 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="text-base font-semibold text-slate-900">
                Test Send to Your Own Email Only
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Safety policy: FounderReach AI never sends emails to actual startup founders. This
              action only delivers a preview to your own verified profile email if SMTP is
              configured in <code className="rounded bg-slate-100 px-1">.env</code>.
            </p>
            <form onSubmit={handleTestSend} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Your Profile Email Address
                </label>
                <input
                  type="email"
                  required
                  value={ownEmail}
                  onChange={(e) => setOwnEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-start gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={confirmOwn}
                  onChange={(e) => setConfirmOwn(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300"
                />
                <span>
                  I confirm this is my own email address and understand no founder will be
                  contacted.
                </span>
              </label>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTestModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!confirmOwn || sendingTest}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {sendingTest ? "Sending..." : "Send Test Preview"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DraftsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl space-y-4">
          <div className="h-16 animate-pulse rounded-xl bg-slate-200/70" />
          <div className="h-96 animate-pulse rounded-xl bg-slate-200/70" />
        </div>
      }
    >
      <DraftsWorkspaceInner />
    </Suspense>
  );
}
