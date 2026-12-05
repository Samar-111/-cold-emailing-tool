"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, Mail, ExternalLink, Trash2 } from "lucide-react";
import { EmailStatusBadge, ScoreBadge } from "@/components/Badges";

interface SavedItem {
  id: string;
  name: string;
  designation: string;
  linkedinUrl: string | null;
  startup: {
    name: string;
    industry: string;
    headquarters: string;
    website: string | null;
  };
  email: { address: string | null; status: string } | null;
  match: { totalScore: number; primaryConnection: string };
}

export default function SavedFoundersPage() {
  const router = useRouter();
  const [items, setItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/founders?savedOnly=true&limit=50")
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function removeSaved(id: string) {
    await fetch(`/api/founders/${id}/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "unsave" }),
    });
    setItems((prev) => prev.filter((x) => x.id !== id));
  }

  async function generateEmail(id: string) {
    setGeneratingId(id);
    try {
      const res = await fetch("/api/emails/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ founderId: id, tone: "concise", createDraft: true }),
      });
      if (res.ok) router.push(`/drafts?founderId=${id}`);
    } finally {
      setGeneratingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Saved Founders
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Shortlisted Indian startup founders ready for personalized cold outreach.
          </p>
        </div>
        <Link
          href="/discover"
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Explore More Founders
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-200/70" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Bookmark className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-base font-semibold text-slate-900">No saved founders yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Bookmark high-fit founders from Discover Founders to build your outreach shortlist.
          </p>
          <Link
            href="/discover"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Browse Founders
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/founders/${item.id}`}
                    className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {item.name}
                  </Link>
                  <ScoreBadge score={item.match.totalScore} />
                  <EmailStatusBadge status={item.email?.status || "Unknown"} />
                </div>
                <div className="mt-1 text-xs text-slate-600">
                  {item.designation} at {item.startup.name} · {item.startup.industry} ·{" "}
                  {item.startup.headquarters}
                </div>
                <div className="mt-1.5 flex items-center gap-3 text-xs">
                  <span className="rounded bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
                    {item.match.primaryConnection}
                  </span>
                  {item.linkedinUrl && (
                    <a
                      href={item.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sky-700 hover:underline"
                    >
                      LinkedIn <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/founders/${item.id}`}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  View Profile
                </Link>
                <button
                  onClick={() => generateEmail(item.id)}
                  disabled={generatingId === item.id}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {generatingId === item.id ? "Generating..." : "Generate Email"}
                </button>
                <button
                  onClick={() => removeSaved(item.id)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:text-rose-600"
                  title="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
