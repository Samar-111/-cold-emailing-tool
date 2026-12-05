"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search, KanbanSquare, Calendar, Check } from "lucide-react";
import { OUTREACH_STATUSES } from "@/lib/types";
import { EmailStatusBadge, OutreachStatusBadge, ScoreBadge } from "@/components/Badges";

interface OutreachRow {
  id: string;
  founderId: string;
  founderName: string;
  designation: string;
  companyName: string;
  industry: string;
  email: string | null;
  emailStatus: string;
  matchScore: number;
  subject: string;
  status: string;
  notes: string | null;
  followUpDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function OutreachTrackerPage() {
  const [items, setItems] = useState<OutreachRow[]>([]);
  const [stats, setStats] = useState<Array<{ status: string; count: number }>>([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedPing, setSavedPing] = useState<string | null>(null);

  const loadOutreach = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ status: statusFilter, search });
      const res = await fetch(`/api/outreach?${qs.toString()}`);
      const data = await res.json();
      setItems(data.items || []);
      setStats(data.stats || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadOutreach();
  }, [loadOutreach]);

  async function updateRecord(
    id: string,
    patch: { status?: string; notes?: string; followUpDate?: string | null }
  ) {
    setSavingId(id);
    try {
      const res = await fetch(`/api/outreach/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        setSavedPing(id);
        setTimeout(() => setSavedPing(null), 1500);
        await loadOutreach();
      }
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Outreach Tracker
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Track email drafts, manual outreach status, replies, and follow-up dates. No real
          founder emails are sent automatically by this app.
        </p>
      </div>

      {/* Status Summary Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setStatusFilter("All")}
          className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
            statusFilter === "All"
              ? "border-indigo-300 bg-indigo-50 text-indigo-700"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          All ({stats.reduce((a, b) => a + b.count, 0)})
        </button>
        {stats.map((st) => (
          <button
            key={st.status}
            onClick={() => setStatusFilter(st.status)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              statusFilter === st.status
                ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {st.status} ({st.count})
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search founder, startup, subject, or notes..."
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-xl bg-slate-200/70" />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <KanbanSquare className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-base font-semibold text-slate-900">
            No outreach records match this view
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Generate a draft for any founder to begin tracking outreach and follow-ups.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((row) => (
            <div
              key={row.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/founders/${row.founderId}`}
                      className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {row.founderName}
                    </Link>
                    <span className="text-xs text-slate-500">
                      {row.designation} · {row.companyName}
                    </span>
                    <ScoreBadge score={row.matchScore} />
                    <OutreachStatusBadge status={row.status} />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="font-medium text-slate-800">Subject:</span> {row.subject}
                    <EmailStatusBadge status={row.emailStatus} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={row.status}
                    disabled={savingId === row.id}
                    onChange={(e) => updateRecord(row.id, { status: e.target.value })}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800"
                  >
                    {OUTREACH_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <Link
                    href={`/drafts?founderId=${row.founderId}`}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                  >
                    Edit Draft
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 md:grid-cols-12">
                <div className="md:col-span-6">
                  <label className="text-[11px] font-medium text-slate-500">Outreach Notes</label>
                  <input
                    defaultValue={row.notes || ""}
                    onBlur={(e) => {
                      if (e.target.value !== (row.notes || "")) {
                        updateRecord(row.id, { notes: e.target.value });
                      }
                    }}
                    placeholder="Add manual contact notes or reply summary (auto-saves on blur)..."
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                    <Calendar className="h-3 w-3" /> Follow-up Date
                  </label>
                  <input
                    type="date"
                    defaultValue={
                      row.followUpDate
                        ? new Date(row.followUpDate).toISOString().slice(0, 10)
                        : ""
                    }
                    onChange={(e) =>
                      updateRecord(row.id, {
                        followUpDate: e.target.value ? e.target.value : null,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="flex flex-col justify-end text-[11px] text-slate-500 md:col-span-3">
                  <div>Created: {new Date(row.createdAt).toLocaleDateString()}</div>
                  <div className="flex items-center gap-1">
                    Updated: {new Date(row.updatedAt).toLocaleDateString()}
                    {savedPing === row.id && (
                      <span className="inline-flex items-center gap-0.5 text-emerald-600 font-medium">
                        <Check className="h-3 w-3" /> Saved
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
