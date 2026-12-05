"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Search, Sparkles, Trash2, ArrowUpRight, Check } from "lucide-react";
import { EmailStatusBadge } from "@/components/Badges";
import { FounderAvatar, MatchRing, StartupMonogram } from "@/components/ui";
import { MotionButton, MotionToast, Reveal, SPRING_GENTLE } from "@/components/motion";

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
  savedNote: string | null;
}

export default function SavedFoundersPage() {
  const router = useRouter();
  const [items, setItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"score" | "company" | "industry">("score");
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [savedPing, setSavedPing] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; type?: "info" | "success" } | null>(null);

  useEffect(() => {
    fetch("/api/founders?savedOnly=true&limit=50")
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function removeSaved(item: SavedItem) {
    setItems((prev) => prev.filter((x) => x.id !== item.id));
    await fetch(`/api/founders/${item.id}/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "unsave" }),
    });
    setToast({ text: `Removed ${item.name} from saved`, type: "info" });
    setTimeout(() => setToast(null), 2200);
  }

  async function saveNote(id: string, note: string) {
    await fetch(`/api/founders/${id}/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save", note }),
    });
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, savedNote: note } : x)));
    setSavedPing(id);
    setTimeout(() => setSavedPing(null), 1500);
  }

  async function generateEmail(id: string) {
    setGeneratingId(id);
    try {
      const res = await fetch("/api/emails/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ founderId: id, tone: "professional", createDraft: true }),
      });
      if (res.ok) router.push(`/drafts?founderId=${id}`);
    } finally {
      setGeneratingId(null);
    }
  }

  const filtered = items
    .filter((item) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return `${item.name} ${item.startup.name} ${item.startup.industry} ${item.savedNote || ""}`
        .toLowerCase()
        .includes(q);
    })
    .sort((a, b) => {
      if (sortBy === "company") return a.startup.name.localeCompare(b.startup.name);
      if (sortBy === "industry") return a.startup.industry.localeCompare(b.startup.industry);
      return b.match.totalScore - a.match.totalScore;
    });

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <Reveal y={10}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-editorial text-3xl font-medium text-zinc-900 sm:text-4xl">
              Saved founders
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600">
              Your curated shortlist of Indian startup founders, complete with personal context
              notes.
            </p>
          </div>
          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-stone-50"
          >
            Discover more founders <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </Reveal>

      <MotionToast message={toast} />

      <Reveal delay={0.04} y={10}>
        <div className="flex flex-col gap-3 rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-xs sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search saved founders, companies, or notes..."
              className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] py-2 pl-9 pr-3 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "score" | "company" | "industry")}
            className="rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-xs font-medium text-zinc-700"
          >
            <option value="score">Sort: Best match</option>
            <option value="company">Sort: Company A–Z</option>
            <option value="industry">Sort: Industry</option>
          </select>
        </div>
      </Reveal>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-60 animate-pulse rounded-2xl bg-stone-200/60" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-stone-200 bg-white p-14 text-center shadow-xs"
        >
          <Bookmark className="mx-auto h-7 w-7 text-zinc-400" />
          <h2 className="font-editorial mt-4 text-2xl font-medium text-zinc-900">
            No saved founders yet
          </h2>
          <p className="mt-1.5 text-sm text-zinc-500">
            Save high-fit founders from Discover to keep track of who you want to contact.
          </p>
          <Link
            href="/discover"
            className="mt-5 inline-block rounded-xl bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Explore Discover
          </Link>
        </motion.div>
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                whileHover={{ y: -3 }}
                transition={SPRING_GENTLE}
                className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs transition-[border-color,box-shadow] duration-200 hover:border-stone-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <FounderAvatar name={item.name} size="md" />
                      <div className="min-w-0">
                        <Link
                          href={`/founders/${item.id}`}
                          className="block truncate text-sm font-semibold text-zinc-900 transition-colors group-hover:text-indigo-700"
                        >
                          {item.name}
                        </Link>
                        <div className="truncate text-xs text-zinc-500">{item.designation}</div>
                      </div>
                    </div>
                    <MatchRing score={item.match.totalScore} size={40} />
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    <StartupMonogram name={item.startup.name} size="xs" />
                    <span className="text-xs font-medium text-zinc-800">{item.startup.name}</span>
                    <span className="rounded-full border border-stone-200 bg-[#FAF9F7] px-2 py-0.5 text-[11px] text-zinc-600">
                      {item.startup.industry}
                    </span>
                  </div>

                  <div className="mt-2.5">
                    <EmailStatusBadge status={item.email?.status || "Unknown"} />
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500">
                      <span>Personal notes</span>
                      {savedPing === item.id && (
                        <span className="inline-flex items-center gap-0.5 text-emerald-600">
                          <Check className="h-3 w-3" /> Saved
                        </span>
                      )}
                    </div>
                    <textarea
                      rows={2}
                      defaultValue={item.savedNote || ""}
                      onBlur={(e) => {
                        if (e.target.value !== (item.savedNote || "")) {
                          saveNote(item.id, e.target.value);
                        }
                      }}
                      placeholder="Add a note on why you want to reach out..."
                      className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-xs text-zinc-700 placeholder:text-zinc-400 focus:border-indigo-400 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                  <button
                    onClick={() => removeSaved(item)}
                    className="inline-flex items-center gap-1 text-xs text-zinc-400 transition-colors hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/founders/${item.id}`}
                      className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-stone-50"
                    >
                      Open profile
                    </Link>
                    <MotionButton
                      onClick={() => generateEmail(item.id)}
                      disabled={generatingId === item.id}
                      className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Sparkles className="h-3 w-3" />
                      {generatingId === item.id ? "Drafting..." : "Generate email"}
                    </MotionButton>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
