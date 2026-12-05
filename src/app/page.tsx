"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Building2,
  Users,
  Bookmark,
  Mail,
  Send,
  UserCheck,
  ArrowUpRight,
  Sparkles,
  CalendarClock,
  ExternalLink,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";
import { EmailStatusBadge, ScoreBadge } from "@/components/Badges";

interface OverviewData {
  profile: {
    fullName: string;
    headline: string | null;
    completion: number;
    onboardingComplete: boolean;
  };
  metrics: {
    totalStartups: number;
    totalFounders: number;
    highMatchCount: number;
    savedCount: number;
    draftsCount: number;
    contactedCount: number;
    publicEmailsCount: number;
    verifiedEmailsCount: number;
  };
  pipelineCounts: Array<{ status: string; count: number }>;
  industryDistribution: Array<{ industry: string; count: number }>;
  recommendedFounders: Array<{
    id: string;
    name: string;
    designation: string;
    companyName: string;
    industry: string;
    headquarters: string;
    website: string | null;
    linkedinUrl: string | null;
    totalScore: number;
    primaryConnection: string;
    reasons: string[];
    emailStatus: string;
    saved: boolean;
  }>;
  recentlyDiscovered: Array<{
    id: string;
    name: string;
    designation: string;
    companyName: string;
    industry: string;
    headquarters: string;
    totalScore: number;
  }>;
  upcomingFollowUps: Array<{
    id: string;
    founderName: string;
    companyName: string;
    status: string;
    followUpDate: string;
  }>;
}

const CHART_COLORS = [
  "#4f46e5",
  "#6366f1",
  "#818cf8",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#64748b",
  "#94a3b8",
];

export default function OverviewPage() {
  const router = useRouter();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/overview")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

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

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-200/70" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-xl bg-slate-200/70" />
          <div className="h-72 animate-pulse rounded-xl bg-slate-200/70" />
        </div>
      </div>
    );
  }

  const kpis = [
    {
      label: "Profile Completion",
      value: `${data.profile.completion}%`,
      sub: "Skills, projects & goals",
      icon: UserCheck,
      href: "/profile",
      accent: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Indian Startups",
      value: data.metrics.totalStartups,
      sub: `${data.metrics.publicEmailsCount} public emails`,
      icon: Building2,
      href: "/database",
      accent: "text-sky-600 bg-sky-50",
    },
    {
      label: "Founders Ranked",
      value: data.metrics.totalFounders,
      sub: `${data.metrics.highMatchCount} match score 70+`,
      icon: Users,
      href: "/discover",
      accent: "text-violet-600 bg-violet-50",
    },
    {
      label: "Saved Prospects",
      value: data.metrics.savedCount,
      sub: "Bookmarked founders",
      icon: Bookmark,
      href: "/saved",
      accent: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Email Drafts",
      value: data.metrics.draftsCount,
      sub: "Ready for review",
      icon: Mail,
      href: "/drafts",
      accent: "text-amber-600 bg-amber-50",
    },
    {
      label: "Contacted",
      value: data.metrics.contactedCount,
      sub: "Manually tracked",
      icon: Send,
      href: "/tracker",
      accent: "text-blue-600 bg-blue-50",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:flex-row md:items-center"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
            <Sparkles className="h-3 w-3" />
            FounderReach AI Workspace
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Welcome back, {data.profile.fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Find the right founders. Build meaningful connections. Get closer to your next
            opportunity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/profile"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Edit Profile / Resume
          </Link>
          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-700"
          >
            Discover Founders
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </motion.div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="group rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-all hover:border-indigo-200 hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{kpi.label}</span>
                <span className={`rounded-lg p-1.5 ${kpi.accent}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                {kpi.value}
              </div>
              <div className="mt-0.5 text-xs text-slate-500">{kpi.sub}</div>
            </Link>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Outreach Pipeline</h2>
              <p className="text-xs text-slate-500">
                Live breakdown across draft, review, and manual outreach stages
              </p>
            </div>
            <Link
              href="/tracker"
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              Open Tracker
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.pipelineCounts.slice(0, 6)}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="status"
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {data.pipelineCounts.slice(0, 6).map((_, index) => (
                    <Cell
                      key={index}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Indian Startup Sector Coverage
              </h2>
              <p className="text-xs text-slate-500">
                Verified startups by primary industry in database
              </p>
            </div>
            <Link
              href="/database"
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              Explore Database
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.industryDistribution}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 24, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="industry"
                  width={105}
                  tick={{ fontSize: 11, fill: "#334155" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" fill="#4f46e5" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recommended Founders + Sidebar Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Top Recommended Founders
              </h2>
              <p className="text-xs text-slate-500">
                Ranked using hybrid skill, domain, project, role, and location compatibility
              </p>
            </div>
            <Link
              href="/discover"
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              View all {data.metrics.totalFounders}
            </Link>
          </div>

          <div className="space-y-3">
            {data.recommendedFounders.map((f) => (
              <div
                key={f.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-colors hover:border-indigo-200 hover:bg-white sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/founders/${f.id}`}
                      className="text-sm font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {f.name}
                    </Link>
                    <span className="text-xs text-slate-500">
                      {f.designation} at {f.companyName}
                    </span>
                    <ScoreBadge score={f.totalScore} />
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
                      {f.primaryConnection}
                    </span>
                    <span>{f.industry}</span>
                    <span>·</span>
                    <span>{f.headquarters}</span>
                    <EmailStatusBadge status={f.emailStatus} />
                  </div>
                  {f.reasons[0] && (
                    <p className="mt-1.5 line-clamp-1 text-xs text-slate-500">{f.reasons[0]}</p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    href={`/founders/${f.id}`}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    View Profile
                  </Link>
                  <button
                    onClick={() => handleGenerateEmail(f.id)}
                    disabled={generatingId === f.id}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {generatingId === f.id ? "Generating..." : "Draft Email"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column: Recently Discovered & Upcoming Follow-ups */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Upcoming Follow-ups
              </h2>
              <CalendarClock className="h-4 w-4 text-slate-400" />
            </div>
            {data.upcomingFollowUps.length === 0 ? (
              <p className="text-xs text-slate-500">
                No follow-up dates scheduled yet. Set reminders in the Outreach Tracker.
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.upcomingFollowUps.map((u) => (
                  <Link
                    key={u.id}
                    href="/tracker"
                    className="block rounded-lg border border-slate-100 bg-slate-50 p-3 hover:border-indigo-200"
                  >
                    <div className="text-xs font-semibold text-slate-900">
                      {u.founderName} · {u.companyName}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                      <span>{u.status}</span>
                      <span>{new Date(u.followUpDate).toLocaleDateString()}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Recently Added Founders
              </h2>
              <Link
                href="/database"
                className="text-xs font-medium text-indigo-600 hover:underline"
              >
                Database
              </Link>
            </div>
            <div className="space-y-2.5">
              {data.recentlyDiscovered.map((f) => (
                <Link
                  key={f.id}
                  href={`/founders/${f.id}`}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-2.5 hover:border-indigo-200"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-slate-900">
                      {f.name}
                    </div>
                    <div className="truncate text-[11px] text-slate-500">
                      {f.companyName} · {f.industry}
                    </div>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
