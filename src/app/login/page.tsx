"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, AlertCircle } from "lucide-react";
import { AnimatedBackground } from "@/components/background";
import { EASE_EDITORIAL, MotionButton } from "@/components/motion";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("samar.anand@vitbhopal.ac.in");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "login", email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        router.push(data.redirectTo || "/dashboard");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoWorkspace() {
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "demo" }),
      });
      const data = await res.json();
      router.push(data.redirectTo || "/dashboard");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#FAF9F7] px-4 py-8 text-zinc-900">
      <AnimatedBackground variant="hero" fixed />
      <div className="relative z-10 mx-auto w-full max-w-5xl">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-700 text-white shadow-xs">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3 13V4.5C3 3.67 3.67 3 4.5 3H13M3 8.5H10.5M10.5 8.5L7.75 5.75M10.5 8.5L7.75 11.25"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-zinc-900">
            FounderReach AI
          </span>
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
        className="relative z-10 mx-auto my-auto w-full max-w-md rounded-2xl border border-stone-200/90 bg-white/95 p-8 shadow-[0_6px_28px_rgba(15,23,42,0.05)] backdrop-blur-xs"
      >
        <h1 className="font-editorial text-3xl font-medium text-zinc-900">Welcome back</h1>
        <p className="mt-1.5 text-sm text-zinc-600">
          Sign in to your FounderReach workspace to view matched founders and drafts.
        </p>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700">Workspace email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu"
              className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-zinc-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <MotionButton
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? "Opening workspace..." : "Sign in to workspace"}
            <ArrowRight className="h-4 w-4" />
          </MotionButton>
        </form>

        <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-wider text-zinc-400">
          <span className="h-px flex-1 bg-stone-200" />
          or
          <span className="h-px flex-1 bg-stone-200" />
        </div>

        <MotionButton
          type="button"
          onClick={handleDemoWorkspace}
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-xs font-semibold text-indigo-800 transition-colors hover:bg-indigo-100/70"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Enter pre-seeded demo workspace (Samar Anand)
        </MotionButton>

        <p className="mt-6 text-center text-xs text-zinc-500">
          New to FounderReach?{" "}
          <Link href="/signup" className="font-medium text-indigo-700 hover:underline">
            Create your profile
          </Link>
        </p>
      </motion.div>

      <div className="relative z-10 mx-auto w-full max-w-5xl text-center text-xs text-zinc-400">
        FounderReach AI · Local workspace authentication backed by SQLite
      </div>
    </div>
  );
}
