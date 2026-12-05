"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  Bookmark,
  ExternalLink,
  Mail,
  MapPin,
  Building2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from "lucide-react";
import { EmailStatusBadge, ScoreBadge } from "@/components/Badges";

interface FounderItem {
  id: string;
  name: string;
  designation: string;
  background: string;
  linkedinUrl: string | null;
  sourceUrl: string;
  startup: {
    id: string;
    name: string;
    oneLiner: string | null;
    description: string;
    industry: string;
    website: string | null;
    headquarters: string;
    stage: string | null;
    foundedYear: number | null;
    careersPage: string | null;
  };
  email: {
    address: string | null;
    status: string;
    mxValid: boolean;
  } | null;
  match: {
    totalScore: number;
    skillScore: number;
    domainScore: number;
    experienceScore: number;
    roleScore: number;
    locationStageScore: number;
    primaryConnection: string;
    reasons: string[];
    dismissed: boolean;
  };
  saved: boolean;
  draftId: string | null;
  outreachStatus: string | null;
}

function DiscoverFoundersInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [industry, setIndustry] = useState("All");
  const [location, setLocation] = useState("All");
  const [minScore, setMinScore] = useState("0");
  const [roleRelevance, setRoleRelevance] = useState("All");
  const [emailStatus, setEmailStatus] = useState("All");
  const [sortBy, setSortBy] = useState("relevance");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<FounderItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [industries, setIndustries] = useState<string[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  const loadFounders = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        search,
        industry,
        location,
        minScore,
        roleRelevance,
        emailStatus,
        sortBy,
        page: String(page),
        limit: "10",
      });
      const res = await fetch(`/api/founders?${qs.toString()}`);
      const data = await res.json();
      setItems(data.items || []);
      setTotal(data.pagination?.total || 0);
      setTotalPages(data.pagination?.totalPages || 1);
      if (data.facets?.industries) setIndustries(data.facets.industries);
      if (data.facets?.locations) setLocations(data.facets.locations);
    } finally {
      setLoading(false);
    }
  }, [search, industry, location, minScore, roleRelevance, emailStatus, sortBy, page]);

  useEffect(() => {
    loadFounders();
  }, [loadFounders]);

  useEffect(() => {
    const q = searchParams.get("search") || "";
    if (q !== search) {
      setSearch(q);
      setPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  async function toggleSave(item: FounderItem) {
    const action = item.saved ? "unsave" : "save";
    await fetch(`/api/founders/${item.id}/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    setItems((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, saved: !item.saved } : x))
    );
  }

  async function dismissFounder(id: string) {
    await fetch(`/api/founders/${id}/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "dismiss" }),
    });
    setItems((prev) => prev.filter((x) => x.id !== id));
    setTotal((t) => Math.max(0, t - 1));
  }

  async function handleGenerateEmail(founderId: string) {
    setGeneratingId(founderId);
    try {
      const res = await fetch("/api/emails/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ founderId, tone: "concise", createDraft: true }),
      });
      if (res.ok) {
        router.push(`/drafts?founderId=${founderId}`);
      }
    } finally {
      setGeneratingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Discover Founders
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Explainable ranking of {total} verified Indian startup founders matched against your
            skills, projects, and target roles.
          </p>
        </div>
        <div className="text-xs font-medium text-slate-500">
          Page {page} of {totalPages} · {total} results
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search founder name, startup, AI, SaaS, Bengaluru..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <SlidersHorizontal className="h-4 w-4" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
            >
              <option value="relevance">Sort: Best Match</option>
              <option value="industry">Sort: Industry</option>
              <option value="location">Sort: Location</option>
              <option value="company">Sort: Company A–Z</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          <select
            value={industry}
            onChange={(e) => {
              setIndustry(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="All">Industry: All</option>
            {industries.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>

          <select
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="All">Location: All India</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            value={minScore}
            onChange={(e) => {
              setMinScore(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="0">Match Score: Any</option>
            <option value="60">60+ Match</option>
            <option value="70">70+ High Match</option>
            <option value="80">80+ Top Match</option>
          </select>

          <select
            value={roleRelevance}
            onChange={(e) => {
              setRoleRelevance(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="All">Role Relevance: All</option>
            <option value="High">High Role Fit (12+/15)</option>
            <option value="Hiring">Has Careers / Jobs Link</option>
          </select>

          <select
            value={emailStatus}
            onChange={(e) => {
              setEmailStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="All">Email Status: All</option>
            <option value="Publicly listed">Publicly listed</option>
            <option value="Inferred">Inferred (MX valid)</option>
            <option value="Unknown">Unknown</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-56 animate-pulse rounded-xl bg-slate-200/70" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            No founders matched these filters
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try lowering the minimum match score or clearing your industry/location filters.
          </p>
          <button
            onClick={() => {
              setSearch("");
              setIndustry("All");
              setLocation("All");
              setMinScore("0");
              setRoleRelevance("All");
              setEmailStatus("All");
              setPage(1);
            }}
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-indigo-200 hover:shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/founders/${item.id}`}
                        className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {item.name}
                      </Link>
                      <ScoreBadge score={item.match.totalScore} />
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-slate-600">
                      {item.designation} ·{" "}
                      <span className="text-slate-900">{item.startup.name}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleSave(item)}
                      title={item.saved ? "Remove from saved" : "Save founder"}
                      className={`rounded-lg border p-1.5 transition-colors ${
                        item.saved
                          ? "border-indigo-200 bg-indigo-50 text-indigo-600"
                          : "border-slate-200 text-slate-400 hover:text-slate-700"
                      }`}
                    >
                      <Bookmark className="h-4 w-4" fill={item.saved ? "currentColor" : "none"} />
                    </button>
                    <button
                      onClick={() => dismissFounder(item.id)}
                      title="Dismiss founder"
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-rose-200 hover:text-rose-600"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Meta Pills */}
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
                    {item.match.primaryConnection}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                    <Building2 className="h-3 w-3" />
                    {item.startup.industry}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                    <MapPin className="h-3 w-3" />
                    {item.startup.headquarters}
                  </span>
                  <EmailStatusBadge status={item.email?.status || "Unknown"} />
                </div>

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {item.startup.oneLiner || item.startup.description}
                </p>

                {/* 3 Reasons for Matching */}
                <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50/80 p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Why Matched
                  </div>
                  <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                    {item.match.reasons.slice(0, 3).map((r, idx) => (
                      <li key={idx} className="line-clamp-1">
                        • {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  {item.linkedinUrl && (
                    <a
                      href={item.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-sky-700 hover:underline"
                    >
                      LinkedIn <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {item.startup.website && (
                    <a
                      href={item.startup.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-slate-600 hover:underline"
                    >
                      Website <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/founders/${item.id}`}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    View Profile
                  </Link>
                  <button
                    onClick={() => handleGenerateEmail(item.id)}
                    disabled={generatingId === item.id}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {generatingId === item.id ? "Generating..." : "Generate Email"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>
          <span className="text-xs text-slate-600">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl space-y-4">
          <div className="h-24 animate-pulse rounded-xl bg-slate-200/70" />
          <div className="h-64 animate-pulse rounded-xl bg-slate-200/70" />
        </div>
      }
    >
      <DiscoverFoundersInner />
    </Suspense>
  );
}
