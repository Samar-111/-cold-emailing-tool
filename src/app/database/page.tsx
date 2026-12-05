"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Download,
  Upload,
  ExternalLink,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { EmailStatusBadge } from "@/components/Badges";

interface StartupRow {
  id: string;
  name: string;
  slug: string;
  oneLiner: string | null;
  description: string;
  industry: string;
  website: string | null;
  headquarters: string;
  foundedYear: number | null;
  stage: string | null;
  careersPage: string | null;
  sourceUrl: string;
  mxValid: boolean;
  completeness: number;
  founders: Array<{
    id: string;
    name: string;
    designation: string;
    linkedinUrl: string | null;
    email: string | null;
    emailStatus: string;
  }>;
}

export default function StartupDatabasePage() {
  const [items, setItems] = useState<StartupRow[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [industry, setIndustry] = useState("All");
  const [verification, setVerification] = useState("All");
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // Add startup modal
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    name: "",
    industry: "AI/ML",
    headquarters: "Bengaluru, KA, India",
    website: "",
    foundedYear: "2024",
    stage: "Seed",
    careersPage: "",
    sourceUrl: "https://www.ycombinator.com/companies",
    description: "",
    founderName: "",
    founderDesignation: "Co-Founder & CEO",
    founderBackground: "",
    founderLinkedin: "",
    founderEmail: "",
    emailStatus: "Unknown",
  });

  // Import CSV modal
  const [importOpen, setImportOpen] = useState(false);
  const [csvText, setCsvText] = useState("");

  const loadStartups = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ search, industry, verification });
      const res = await fetch(`/api/startups?${qs.toString()}`);
      const data = await res.json();
      setItems(data.items || []);
      if (data.industries) setIndustries(data.industries);
    } finally {
      setLoading(false);
    }
  }, [search, industry, verification]);

  useEffect(() => {
    loadStartups();
  }, [loadStartups]);

  async function handleAddStartup(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/startups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...addForm,
        foundedYear: addForm.foundedYear ? Number(addForm.foundedYear) : null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "error", text: data.error || "Could not add startup." });
    } else {
      setAddOpen(false);
      setFeedback({ type: "success", text: `Added ${addForm.name} and recomputed matches.` });
      await loadStartups();
    }
  }

  async function handleImportCsv(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/startups/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv: csvText }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "error", text: data.error || "CSV import failed." });
    } else {
      setImportOpen(false);
      setCsvText("");
      setFeedback({
        type: "success",
        text: `Imported ${data.createdStartups} startups and ${data.createdFounders} founders (${data.skippedDuplicates} duplicates skipped).`,
      });
      await loadStartups();
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Startup Database Explorer
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {items.length} verified Indian startups with public directory sources, data
            completeness scores, and CSV import/export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/startups/export"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
          <button
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Upload className="h-3.5 w-3.5" /> Import CSV
          </button>
          <button
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" /> Add Startup
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-xs ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search startup, founder, or city..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
        >
          <option value="All">Industry: All</option>
          {industries.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>
        <select
          value={verification}
          onChange={(e) => setVerification(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
        >
          <option value="All">Email Verification: All</option>
          <option value="Publicly listed">Publicly listed</option>
          <option value="Inferred">Inferred</option>
          <option value="Unknown">Unknown</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Startup</th>
                <th className="px-4 py-3">Industry & HQ</th>
                <th className="px-4 py-3">Founders & Email Status</th>
                <th className="px-4 py-3">Completeness</th>
                <th className="px-4 py-3">Sources</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    Loading startups...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    No startups found for the current filters.
                  </td>
                </tr>
              ) : (
                items.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 align-top max-w-xs">
                      <div className="font-semibold text-slate-900 text-sm">{s.name}</div>
                      <p className="mt-0.5 line-clamp-2 text-slate-600">
                        {s.oneLiner || s.description}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <span className="inline-block rounded bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
                        {s.industry}
                      </span>
                      <div className="mt-1 text-slate-600">{s.headquarters}</div>
                      {s.foundedYear && (
                        <div className="text-[11px] text-slate-400">Est. {s.foundedYear}</div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top space-y-1.5">
                      {s.founders.map((f) => (
                        <div key={f.id} className="flex flex-wrap items-center gap-1.5">
                          <Link
                            href={`/founders/${f.id}`}
                            className="font-medium text-slate-900 hover:text-indigo-600"
                          >
                            {f.name}
                          </Link>
                          <EmailStatusBadge status={f.emailStatus} />
                        </div>
                      ))}
                    </td>
                    <td className="px-4 py-3.5 align-top w-32">
                      <div className="flex items-center justify-between text-[11px] text-slate-600">
                        <span>{s.completeness}%</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${s.completeness}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top space-y-1">
                      <a
                        href={s.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                      >
                        Directory <ExternalLink className="h-3 w-3" />
                      </a>
                      {s.website && (
                        <div>
                          <a
                            href={s.website}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-slate-600 hover:underline"
                          >
                            Website <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Startup Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Add Verified Startup & Founder
              </h3>
              <button onClick={() => setAddOpen(false)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddStartup} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Company Name *"
                  value={addForm.name}
                  onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2"
                />
                <input
                  required
                  placeholder="Industry (e.g. AI/ML) *"
                  value={addForm.industry}
                  onChange={(e) => setAddForm({ ...addForm, industry: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2"
                />
                <input
                  required
                  placeholder="Headquarters *"
                  value={addForm.headquarters}
                  onChange={(e) => setAddForm({ ...addForm, headquarters: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2"
                />
                <input
                  placeholder="Website (https://...)"
                  value={addForm.website}
                  onChange={(e) => setAddForm({ ...addForm, website: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <input
                required
                placeholder="Source URL *"
                value={addForm.sourceUrl}
                onChange={(e) => setAddForm({ ...addForm, sourceUrl: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2"
              />
              <textarea
                required
                rows={2}
                placeholder="Company Description (min 10 chars) *"
                value={addForm.description}
                onChange={(e) => setAddForm({ ...addForm, description: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2"
              />
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <input
                  required
                  placeholder="Founder Name *"
                  value={addForm.founderName}
                  onChange={(e) => setAddForm({ ...addForm, founderName: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2"
                />
                <input
                  required
                  placeholder="Founder Designation *"
                  value={addForm.founderDesignation}
                  onChange={(e) => setAddForm({ ...addForm, founderDesignation: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2"
                />
                <input
                  placeholder="Verified LinkedIn URL"
                  value={addForm.founderLinkedin}
                  onChange={(e) => setAddForm({ ...addForm, founderLinkedin: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2"
                />
                <input
                  placeholder="Founder Public Email (optional)"
                  value={addForm.founderEmail}
                  onChange={(e) => setAddForm({ ...addForm, founderEmail: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <textarea
                required
                rows={2}
                placeholder="Founder Public Background *"
                value={addForm.founderBackground}
                onChange={(e) => setAddForm({ ...addForm, founderBackground: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import CSV Modal */}
      {importOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Import Startups CSV</h3>
              <button onClick={() => setImportOpen(false)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Required headers: <code>startup_name,industry,headquarters,founder_name</code>.
              Duplicates are automatically skipped.
            </p>
            <form onSubmit={handleImportCsv} className="mt-3 space-y-3">
              <input
                type="file"
                accept=".csv"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) setCsvText(await file.text());
                }}
                className="block w-full text-xs text-slate-600"
              />
              <textarea
                rows={6}
                required
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder="Paste CSV text or select a .csv file above..."
                className="w-full rounded-lg border border-slate-200 p-2.5 font-mono text-xs"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setImportOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Import CSV
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
