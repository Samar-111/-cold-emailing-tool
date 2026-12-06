"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  UploadCloud,
  CheckCircle2,
  Plus,
  Trash2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Save,
  FileText,
  AlertTriangle,
  RotateCcw,
  Award,
  Info,
} from "lucide-react";
import type { ParsedResumeData } from "@/lib/types";
import {
  EASE_EDITORIAL,
  MotionButton,
  MotionToast,
  Reveal,
  SPRING_SNAPPY,
} from "@/components/motion";

interface ProfileFormState {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  bio: string;
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  preferredDomains: string[];
  preferredRoles: string[];
  preferredLocations: string[];
  preferredStages: string[];
  careerInterests: string[];
  achievements: string[];
  certifications: string[];
  resumeFileName: string | null;
  resumeText: string | null;
  educations: Array<{
    institution: string;
    degree: string;
    fieldOfStudy: string;
    graduationYear: number | null;
    cgpa: string;
  }>;
  experiences: Array<{
    company: string;
    role: string;
    duration: string;
    description: string;
    isInternship: boolean;
  }>;
  projects: Array<{
    name: string;
    description: string;
    techStack: string[];
  }>;
  skills: Array<{
    name: string;
    category: string;
  }>;
}

const STEPS = [
  { id: 1, title: "Upload & review resume", short: "Resume" },
  { id: 2, title: "Personal details", short: "Details" },
  { id: 3, title: "Skills & experience", short: "Experience" },
  { id: 4, title: "Career interests", short: "Interests" },
  { id: 5, title: "Startup industries", short: "Industries" },
  { id: 6, title: "Review profile", short: "Review" },
];

const SUGGESTED_INTERESTS = [
  "Backend Engineering",
  "Software Development",
  "AI/ML",
  "Generative AI",
  "LLM Applications",
  "Full-Stack Development",
  "AI-powered products",
  "Developer Tools",
  "Distributed Systems",
  "Product Engineering",
];

const SUGGESTED_ROLES = [
  "Software Engineer Intern",
  "Backend Developer Intern",
  "Full Stack Developer Intern",
  "AI Engineer Intern",
  "Founding Engineer Intern",
  "ML Engineer Intern",
];

const STARTUP_INDUSTRIES = [
  "AI/ML",
  "SaaS",
  "Developer Tools",
  "Fintech",
  "Healthtech",
  "Edtech",
  "B2B Technology",
  "E-commerce",
  "Climate Tech",
];

const SUGGESTED_LOCATIONS = [
  "India",
  "Bengaluru",
  "Mumbai",
  "Gurugram",
  "New Delhi",
  "Hyderabad",
  "Pune",
  "Chennai",
  "Remote",
];

function emptyProfileForm(accountEmail = "", accountName = ""): ProfileFormState {
  return {
    fullName: accountName,
    email: accountEmail,
    phone: "",
    location: "",
    headline: "",
    bio: "",
    githubUrl: "",
    linkedinUrl: "",
    portfolioUrl: "",
    preferredDomains: [],
    preferredRoles: [],
    preferredLocations: [],
    preferredStages: [],
    careerInterests: [],
    achievements: [],
    certifications: [],
    resumeFileName: null,
    resumeText: null,
    educations: [],
    experiences: [],
    projects: [],
    skills: [],
  };
}

function buildStateFromParsedResume(
  fileName: string,
  p: ParsedResumeData
): ProfileFormState {
  return {
    fullName: p.fullName || "",
    email: p.email || "",
    phone: p.phone || "",
    location: p.location || "",
    headline: p.headline || "",
    bio: p.bio || "",
    githubUrl: p.githubUrl || "",
    linkedinUrl: p.linkedinUrl || "",
    portfolioUrl: p.portfolioUrl || "",
    preferredDomains: [],
    preferredRoles: p.preferredRoles || [],
    preferredLocations: p.location ? [p.location] : [],
    preferredStages: [],
    careerInterests: p.careerInterests || [],
    achievements: p.achievements || [],
    certifications: p.certifications || [],
    resumeFileName: fileName,
    resumeText: p.rawText || null,
    educations: (p.educations || []).map((e) => ({
      institution: e.institution,
      degree: e.degree,
      fieldOfStudy: e.fieldOfStudy || "",
      graduationYear: e.graduationYear ?? null,
      cgpa: e.cgpa || "",
    })),
    experiences: (p.experiences || []).map((e) => ({
      company: e.company,
      role: e.role,
      duration: e.duration || "",
      description: e.description || "",
      isInternship: e.isInternship,
    })),
    projects: (p.projects || []).map((pr) => ({
      name: pr.name,
      description: pr.description || "",
      techStack: pr.techStack || [],
    })),
    skills: p.skills || [],
  };
}

export default function ProfileOnboardingPage() {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [form, setForm] = useState<ProfileFormState | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [completion, setCompletion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Parsed resume staging state — strictly isolated from previous user/demo profile
  const [reviewDraft, setReviewDraft] = useState<ProfileFormState | null>(null);
  const [parseMeta, setParseMeta] = useState<{
    uploadId: string;
    fileName: string;
    fileHash: string;
    engine: string;
    isDuplicate: boolean;
    reviewFlags: string[];
  } | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // Stale request & duplicate tracking refs
  const uploadSeqRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const lastFileHashRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [newSkill, setNewSkill] = useState("");
  const [newCert, setNewCert] = useState("");
  const [newInterest, setNewInterest] = useState("");
  const [reviewSkillInput, setReviewSkillInput] = useState("");
  const [reviewCertInput, setReviewCertInput] = useState("");
  const [reviewInterestInput, setReviewInterestInput] = useState("");

  useEffect(() => {
    fetch("/api/profile", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.error) {
          setForm(emptyProfileForm());
          setLoading(false);
          return;
        }
        setIsDemo(Boolean(d.isDemo));
        setForm({
          fullName: d.fullName || "",
          email: d.email || "",
          phone: d.phone || "",
          location: d.location || "",
          headline: d.headline || "",
          bio: d.bio || "",
          githubUrl: d.githubUrl || "",
          linkedinUrl: d.linkedinUrl || "",
          portfolioUrl: d.portfolioUrl || "",
          preferredDomains: d.preferredDomains || [],
          preferredRoles: d.preferredRoles || [],
          preferredLocations: d.preferredLocations || [],
          preferredStages: d.preferredStages || [],
          careerInterests: d.careerInterests || [],
          achievements: d.achievements || [],
          certifications: d.certifications || [],
          resumeFileName: d.resumeFileName || null,
          resumeText: null,
          educations: (d.educations || []).map((e: Record<string, unknown>) => ({
            institution: String(e.institution || ""),
            degree: String(e.degree || ""),
            fieldOfStudy: String(e.fieldOfStudy || ""),
            graduationYear: typeof e.graduationYear === "number" ? e.graduationYear : null,
            cgpa: String(e.cgpa || ""),
          })),
          experiences: (d.experiences || []).map((e: Record<string, unknown>) => ({
            company: String(e.company || ""),
            role: String(e.role || ""),
            duration: String(e.duration || ""),
            description: String(e.description || ""),
            isInternship: Boolean(e.isInternship ?? true),
          })),
          projects: (d.projects || []).map((p: Record<string, unknown>) => ({
            name: String(p.name || ""),
            description: String(p.description || ""),
            techStack: Array.isArray(p.techStack) ? (p.techStack as string[]) : [],
          })),
          skills: d.skills || [],
        });
        setCompletion(d.completion || 0);
        setLoading(false);
      })
      .catch(() => {
        setForm(emptyProfileForm());
        setLoading(false);
      });
  }, []);

  function goToStep(nextStep: number) {
    setDirection(nextStep >= step ? 1 : -1);
    setStep(nextStep);
  }

  async function handleResumeUpload(file: File) {
    // Immediate clear of any stale previous parse preview or error
    setParseError(null);
    setReviewDraft(null);
    setParseMeta(null);
    setFeedback(null);

    // Client-side pre-checks before network call
    const lower = file.name.toLowerCase();
    const validExt = lower.endsWith(".pdf") || lower.endsWith(".docx") || lower.endsWith(".txt");
    if (!validExt) {
      setParseError(
        `Unsupported format ("${file.name}"). Please upload a .pdf, .docx, or .txt resume.`
      );
      return;
    }
    if (file.size === 0) {
      setParseError(`"${file.name}" is empty (0 bytes). Please upload a valid resume file.`);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setParseError(`"${file.name}" exceeds the 5 MB file limit.`);
      return;
    }

    // Abort any older in-flight parse so stale responses cannot overwrite newer uploads
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    uploadSeqRef.current += 1;
    const seq = uploadSeqRef.current;
    const uploadId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `up-${Date.now()}-${seq}`;

    setParsing(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("uploadId", uploadId);

      const res = await fetch("/api/resume/parse", {
        method: "POST",
        body: fd,
        cache: "no-store",
        signal: controller.signal,
      });

      // Discard stale response if user triggered a newer upload while waiting
      if (seq !== uploadSeqRef.current) return;

      const data = await res.json();
      if (!res.ok) {
        setParseError(data.error || "Resume parsing failed.");
        setFeedback({ type: "error", text: data.error || "Resume parsing failed." });
        return;
      }

      const parsed = data.parsed as ParsedResumeData;
      const fileHash = String(data.fileHash || "");
      const isDuplicate = Boolean(fileHash && lastFileHashRef.current === fileHash);
      if (fileHash) lastFileHashRef.current = fileHash;

      // Build editable review state EXCLUSIVELY from the newly uploaded file (NO demo/old fallback!)
      const extractedState = buildStateFromParsedResume(data.fileName, parsed);

      setReviewDraft(extractedState);
      setParseMeta({
        uploadId: data.uploadId || uploadId,
        fileName: data.fileName,
        fileHash,
        engine: parsed.engine,
        isDuplicate,
        reviewFlags: parsed.reviewFlags || [],
      });

      setFeedback({
        type: "success",
        text: isDuplicate
          ? `Re-parsed "${data.fileName}" freshly (${parsed.engine}). Review below and save.`
          : `Successfully extracted structured profile from "${data.fileName}" (${parsed.engine}).`,
      });
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      if (seq !== uploadSeqRef.current) return;
      const msg = "Network or server error while reading your resume. Please try again.";
      setParseError(msg);
      setFeedback({ type: "error", text: msg });
    } finally {
      if (seq === uploadSeqRef.current) {
        setParsing(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    }
  }

  async function saveProfileStateToServer(
    nextForm: ProfileFormState,
    options?: { clearDrafts?: boolean; navigateToStep?: number }
  ) {
    if (!nextForm.fullName.trim()) {
      setFeedback({
        type: "error",
        text: "Please enter a Full Name before saving your profile.",
      });
      return false;
    }
    if (!nextForm.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextForm.email.trim())) {
      setFeedback({
        type: "error",
        text: "Please enter a valid Email address before saving your profile (not found in resume).",
      });
      return false;
    }

    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          ...nextForm,
          onboardingComplete: true,
          clearDrafts: Boolean(options?.clearDrafts),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Could not save profile." });
        return false;
      }

      setForm(nextForm);
      setIsDemo(false);
      setCompletion(data.completion);
      if (options?.clearDrafts) {
        setReviewDraft(null);
        setParseMeta(null);
      }
      if (typeof options?.navigateToStep === "number") {
        goToStep(options.navigateToStep);
      }

      window.dispatchEvent(new Event("fr-profile-updated"));
      setFeedback({
        type: "success",
        text: `Saved ${nextForm.fullName}'s profile (${data.completion}% complete) and recomputed matches across ${data.recomputedMatches} founders.`,
      });
      return true;
    } catch {
      setFeedback({ type: "error", text: "Network error saving profile." });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveExtractedReview() {
    if (!reviewDraft) return;
    await saveProfileStateToServer(reviewDraft, {
      clearDrafts: true,
      navigateToStep: 6,
    });
  }

  function handleContinueInWizardWithReview() {
    if (!reviewDraft) return;
    // Completely replace form with extracted review state — zero inheritance of old/demo fields
    setForm(reviewDraft);
    setReviewDraft(null);
    setParseMeta(null);
    goToStep(2);
  }

  async function handleResetBlankProfile() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/profile", { method: "DELETE", cache: "no-store" });
      if (res.ok && form) {
        const blank = emptyProfileForm(form.email, "");
        setForm(blank);
        setReviewDraft(null);
        setParseMeta(null);
        setParseError(null);
        setCompletion(0);
        setIsDemo(false);
        window.dispatchEvent(new Event("fr-profile-updated"));
        setFeedback({
          type: "success",
          text: "Cleared previous profile data. Upload a resume or enter your details manually.",
        });
      }
    } finally {
      setSaving(false);
    }
  }

  function toggleArrayChip(
    field: "careerInterests" | "preferredRoles" | "preferredDomains" | "preferredLocations",
    value: string
  ) {
    if (!form) return;
    const current = form[field];
    const exists = current.includes(value);
    setForm({
      ...form,
      [field]: exists ? current.filter((x) => x !== value) : [...current, value],
    });
  }

  async function handleSaveProfile() {
    if (!form) return;
    await saveProfileStateToServer(form, { clearDrafts: false });
  }

  if (loading || !form) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-stone-200/60" />
        <div className="h-96 animate-pulse rounded-2xl bg-stone-200/60" />
      </div>
    );
  }

  const progressPct = Math.round((step / STEPS.length) * 100);

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <Reveal y={10}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-editorial text-3xl font-medium text-zinc-900 sm:text-4xl">
              Build your profile
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600">
              Step {step} of {STEPS.length} — {STEPS[step - 1].title}. Your profile drives every
              match explanation and introduction.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetBlankProfile}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-stone-50 hover:text-zinc-900"
              title="Clear all profile fields to start fresh"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear profile
            </button>
            <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700">
              Completeness:{" "}
              <span className="font-mono font-semibold text-indigo-700">{completion}%</span>
            </div>
          </div>
        </div>
      </Reveal>

      {isDemo && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/80 px-4 py-3 text-xs text-amber-950 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 sm:items-center">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 sm:mt-0" />
            <span>
              Viewing the pre-seeded <strong>Demo Profile</strong>. Uploading a resume below
              extracts your file from scratch and replaces demo details cleanly.
            </span>
          </div>
          <button
            type="button"
            onClick={handleResetBlankProfile}
            disabled={saving}
            className="shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-1 font-medium text-amber-900 hover:bg-amber-100/60"
          >
            Start blank
          </button>
        </div>
      )}

      {/* Animated Progress Stepper */}
      <div className="rounded-2xl border border-stone-200/90 bg-white/90 p-4 shadow-xs backdrop-blur-xs">
        <div className="h-1 w-full overflow-hidden rounded-full bg-stone-100">
          <motion.div
            className="h-full rounded-full bg-indigo-600"
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
          />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {STEPS.map((s) => {
            const active = s.id === step;
            const done = s.id < step;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goToStep(s.id)}
                className={`relative rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                  active
                    ? "text-indigo-800"
                    : done
                    ? "bg-[#FAF9F7] text-zinc-800 hover:bg-stone-100"
                    : "text-zinc-400 hover:bg-stone-50 hover:text-zinc-600"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="onboarding-step-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-xl bg-indigo-50 ring-1 ring-indigo-200"
                  />
                )}
                <div className="relative z-10 font-mono text-[10px]">0{s.id}</div>
                <div className="relative z-10 truncate font-medium">{s.short}</div>
              </button>
            );
          })}
        </div>
      </div>

      <MotionToast message={feedback} />

      {/* Direction-Aware Horizontal Step Transitions */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={step}
          custom={direction}
          initial={{ opacity: 0, x: direction * 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -24 }}
          transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
          className="rounded-2xl border border-stone-200/90 bg-white/95 p-6 shadow-xs backdrop-blur-xs sm:p-8"
        >
          {/* STEP 1: Upload + Live Editable Review */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Upload your resume
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                  Drag and drop a PDF, DOCX, or TXT resume (up to 5 MB). Fields are extracted
                  strictly from your uploaded file—never filled with someone else&apos;s defaults.
                </p>
              </div>

              <motion.label
                animate={{ scale: dragActive ? 1.015 : 1 }}
                transition={SPRING_SNAPPY}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleResumeUpload(f);
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  dragActive
                    ? "border-indigo-500 bg-indigo-50/50"
                    : "border-stone-300 bg-[#FAF9F7] hover:border-indigo-300 hover:bg-indigo-50/20"
                }`}
              >
                <motion.div
                  animate={parsing ? { y: [-2, 2, -2] } : { y: 0 }}
                  transition={parsing ? { repeat: Infinity, duration: 1 } : undefined}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-xs"
                >
                  <UploadCloud className="h-6 w-6 text-indigo-700" />
                </motion.div>
                <span className="mt-3 text-sm font-semibold text-zinc-900">
                  {parsing
                    ? "Extracting text and structuring resume..."
                    : "Drop your resume here, or click to browse"}
                </span>
                <span className="mt-1 text-xs text-zinc-500">PDF, DOCX, or TXT · Max 5 MB</span>
                {form.resumeFileName && !reviewDraft && (
                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1 text-[11px] text-zinc-600">
                    <FileText className="h-3 w-3 text-indigo-600" />
                    Saved resume file: {form.resumeFileName}
                  </span>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  disabled={parsing}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleResumeUpload(file);
                  }}
                />
              </motion.label>

              {/* Explicit Error State — Never falls back to prefilled data */}
              {parseError && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50/90 p-5 space-y-3">
                  <div className="flex items-start gap-2.5 text-rose-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <div>
                      <div className="text-sm font-semibold">Resume extraction unsuccessful</div>
                      <p className="mt-1 text-xs leading-relaxed text-rose-800">{parseError}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setParseError(null);
                        fileInputRef.current?.click();
                      }}
                      className="rounded-xl bg-rose-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-rose-800"
                    >
                      Upload a different file
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setParseError(null);
                        if (isDemo) handleResetBlankProfile();
                        goToStep(2);
                      }}
                      className="rounded-xl border border-rose-300 bg-white px-3.5 py-1.5 text-xs font-medium text-rose-900 hover:bg-rose-100/50"
                    >
                      Enter profile details manually →
                    </button>
                  </div>
                </div>
              )}

              {/* Editable Extracted Resume Review Screen */}
              <AnimatePresence>
                {reviewDraft && parseMeta && (
                  <motion.div
                    key={parseMeta.uploadId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="rounded-2xl border border-indigo-200 bg-indigo-50/45 p-5 space-y-5"
                  >
                    {/* Header Banner */}
                    <div className="flex flex-col justify-between gap-3 border-b border-indigo-200/70 pb-4 sm:flex-row sm:items-center">
                      <div>
                        <div className="flex items-center gap-2 text-sm font-semibold text-indigo-950">
                          <Sparkles className="h-4 w-4 text-indigo-700" />
                          Extracted from {parseMeta.fileName}
                          <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-indigo-700">
                            {parseMeta.engine}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-indigo-900/75">
                          Review and edit any extracted field below before saving. Unmentioned fields
                          stay empty rather than copied from another profile.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <MotionButton
                          type="button"
                          onClick={handleSaveExtractedReview}
                          disabled={saving}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-800 disabled:opacity-60"
                        >
                          <Save className="h-3.5 w-3.5" />
                          {saving ? "Saving..." : "Save & Replace Profile"}
                        </MotionButton>
                        <button
                          type="button"
                          onClick={handleContinueInWizardWithReview}
                          className="rounded-xl border border-indigo-300 bg-white px-3.5 py-2 text-xs font-medium text-indigo-800 hover:bg-indigo-50"
                        >
                          Edit in full wizard →
                        </button>
                      </div>
                    </div>

                    {parseMeta.isDuplicate && (
                      <div className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-[11px] text-sky-900">
                        Same file uploaded again — re-extracted freshly from file bytes (upload ID:{" "}
                        <code className="font-mono">{parseMeta.uploadId.slice(0, 8)}</code>).
                      </div>
                    )}

                    {/* Ambiguity / Missing Info Review Flags */}
                    {parseMeta.reviewFlags.length > 0 && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-xs text-amber-950 space-y-1">
                        <div className="font-semibold flex items-center gap-1.5">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                          Review notes (nothing invented)
                        </div>
                        <ul className="list-disc pl-5 text-[11px] space-y-0.5 text-amber-900">
                          {parseMeta.reviewFlags.map((flag) => (
                            <li key={flag}>{flag}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* 1. Personal Information */}
                    <div className="rounded-xl border border-indigo-100 bg-white p-4 space-y-3">
                      <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                        Personal Information
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="text-[11px] font-medium text-zinc-600">Full Name *</label>
                          <input
                            value={reviewDraft.fullName}
                            onChange={(e) =>
                              setReviewDraft({ ...reviewDraft, fullName: e.target.value })
                            }
                            placeholder="Not detected — enter full name"
                            className="mt-1 w-full rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-xs focus:border-indigo-400 focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-zinc-600">Email *</label>
                          <input
                            type="email"
                            value={reviewDraft.email}
                            onChange={(e) =>
                              setReviewDraft({ ...reviewDraft, email: e.target.value })
                            }
                            placeholder="Not provided — enter email to save"
                            className="mt-1 w-full rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-xs focus:border-indigo-400 focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-zinc-600">Phone</label>
                          <input
                            value={reviewDraft.phone}
                            onChange={(e) =>
                              setReviewDraft({ ...reviewDraft, phone: e.target.value })
                            }
                            placeholder="Not provided"
                            className="mt-1 w-full rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-xs focus:border-indigo-400 focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-zinc-600">Location</label>
                          <input
                            value={reviewDraft.location}
                            onChange={(e) =>
                              setReviewDraft({ ...reviewDraft, location: e.target.value })
                            }
                            placeholder="Not provided"
                            className="mt-1 w-full rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-xs focus:border-indigo-400 focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-zinc-600">GitHub URL</label>
                          <input
                            value={reviewDraft.githubUrl}
                            onChange={(e) =>
                              setReviewDraft({ ...reviewDraft, githubUrl: e.target.value })
                            }
                            placeholder="Not provided"
                            className="mt-1 w-full rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-xs focus:border-indigo-400 focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-zinc-600">LinkedIn URL</label>
                          <input
                            value={reviewDraft.linkedinUrl}
                            onChange={(e) =>
                              setReviewDraft({ ...reviewDraft, linkedinUrl: e.target.value })
                            }
                            placeholder="Not provided"
                            className="mt-1 w-full rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-xs focus:border-indigo-400 focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-zinc-600">Summary / Bio</label>
                        <textarea
                          rows={2}
                          value={reviewDraft.bio}
                          onChange={(e) => setReviewDraft({ ...reviewDraft, bio: e.target.value })}
                          placeholder="Not provided in resume"
                          className="mt-1 w-full rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-xs focus:border-indigo-400 focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* 2. Education */}
                    <div className="rounded-xl border border-indigo-100 bg-white p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                          Education ({reviewDraft.educations.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setReviewDraft({
                              ...reviewDraft,
                              educations: [
                                ...reviewDraft.educations,
                                {
                                  institution: "",
                                  degree: "",
                                  fieldOfStudy: "",
                                  graduationYear: null,
                                  cgpa: "",
                                },
                              ],
                            })
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-700 hover:underline"
                        >
                          <Plus className="h-3 w-3" /> Add education
                        </button>
                      </div>
                      {reviewDraft.educations.length === 0 ? (
                        <div className="text-xs text-zinc-400">No education entries detected.</div>
                      ) : (
                        reviewDraft.educations.map((ed, idx) => (
                          <div
                            key={idx}
                            className="grid grid-cols-1 gap-2 rounded-lg border border-stone-200 bg-[#FAF9F7] p-2.5 sm:grid-cols-12"
                          >
                            <input
                              value={ed.institution}
                              placeholder="College / University"
                              onChange={(e) => {
                                const next = [...reviewDraft.educations];
                                next[idx] = { ...next[idx], institution: e.target.value };
                                setReviewDraft({ ...reviewDraft, educations: next });
                              }}
                              className="rounded border border-stone-200 bg-white px-2 py-1 text-xs sm:col-span-5"
                            />
                            <input
                              value={ed.degree}
                              placeholder="Degree"
                              onChange={(e) => {
                                const next = [...reviewDraft.educations];
                                next[idx] = { ...next[idx], degree: e.target.value };
                                setReviewDraft({ ...reviewDraft, educations: next });
                              }}
                              className="rounded border border-stone-200 bg-white px-2 py-1 text-xs sm:col-span-4"
                            />
                            <input
                              type="number"
                              value={ed.graduationYear ?? ""}
                              placeholder="Year"
                              onChange={(e) => {
                                const next = [...reviewDraft.educations];
                                next[idx] = {
                                  ...next[idx],
                                  graduationYear: e.target.value ? Number(e.target.value) : null,
                                };
                                setReviewDraft({ ...reviewDraft, educations: next });
                              }}
                              className="rounded border border-stone-200 bg-white px-2 py-1 text-xs sm:col-span-2"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setReviewDraft({
                                  ...reviewDraft,
                                  educations: reviewDraft.educations.filter((_, i) => i !== idx),
                                })
                              }
                              className="flex items-center justify-center text-zinc-400 hover:text-rose-600 sm:col-span-1"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    {/* 3. Skills */}
                    <div className="rounded-xl border border-indigo-100 bg-white p-4 space-y-2.5">
                      <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                        Extracted Skills ({reviewDraft.skills.length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {reviewDraft.skills.map((sk, idx) => (
                          <span
                            key={`${sk.name}-${idx}`}
                            className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-800"
                          >
                            {sk.name}
                            <button
                              type="button"
                              onClick={() =>
                                setReviewDraft({
                                  ...reviewDraft,
                                  skills: reviewDraft.skills.filter((_, i) => i !== idx),
                                })
                              }
                              className="text-indigo-400 hover:text-indigo-900"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="flex max-w-sm gap-2 pt-1">
                        <input
                          value={reviewSkillInput}
                          onChange={(e) => setReviewSkillInput(e.target.value)}
                          placeholder="Add skill..."
                          className="flex-1 rounded-lg border border-stone-200 bg-[#FAF9F7] px-2.5 py-1 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!reviewSkillInput.trim()) return;
                            setReviewDraft({
                              ...reviewDraft,
                              skills: [
                                ...reviewDraft.skills,
                                { name: reviewSkillInput.trim(), category: "Technical" },
                              ],
                            });
                            setReviewSkillInput("");
                          }}
                          className="rounded-lg border border-stone-200 px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-stone-50"
                        >
                          Add
                        </button>
                      </div>
                    </div>

                    {/* 4. Experience & 5. Projects */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-xl border border-indigo-100 bg-white p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                            Experience ({reviewDraft.experiences.length})
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setReviewDraft({
                                ...reviewDraft,
                                experiences: [
                                  ...reviewDraft.experiences,
                                  {
                                    company: "",
                                    role: "",
                                    duration: "",
                                    description: "",
                                    isInternship: true,
                                  },
                                ],
                              })
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-700 hover:underline"
                          >
                            <Plus className="h-3 w-3" /> Add
                          </button>
                        </div>
                        {reviewDraft.experiences.length === 0 ? (
                          <div className="text-xs text-zinc-400">No work experience extracted.</div>
                        ) : (
                          reviewDraft.experiences.map((ex, idx) => (
                            <div
                              key={idx}
                              className="space-y-1.5 rounded-lg border border-stone-200 bg-[#FAF9F7] p-2.5"
                            >
                              <div className="flex gap-1.5">
                                <input
                                  value={ex.role}
                                  placeholder="Job Title"
                                  onChange={(e) => {
                                    const next = [...reviewDraft.experiences];
                                    next[idx] = { ...next[idx], role: e.target.value };
                                    setReviewDraft({ ...reviewDraft, experiences: next });
                                  }}
                                  className="flex-1 rounded border border-stone-200 bg-white px-2 py-1 text-xs font-medium"
                                />
                                <input
                                  value={ex.company}
                                  placeholder="Company"
                                  onChange={(e) => {
                                    const next = [...reviewDraft.experiences];
                                    next[idx] = { ...next[idx], company: e.target.value };
                                    setReviewDraft({ ...reviewDraft, experiences: next });
                                  }}
                                  className="flex-1 rounded border border-stone-200 bg-white px-2 py-1 text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setReviewDraft({
                                      ...reviewDraft,
                                      experiences: reviewDraft.experiences.filter(
                                        (_, i) => i !== idx
                                      ),
                                    })
                                  }
                                  className="text-zinc-400 hover:text-rose-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <textarea
                                rows={2}
                                value={ex.description}
                                placeholder="Description"
                                onChange={(e) => {
                                  const next = [...reviewDraft.experiences];
                                  next[idx] = { ...next[idx], description: e.target.value };
                                  setReviewDraft({ ...reviewDraft, experiences: next });
                                }}
                                className="w-full rounded border border-stone-200 bg-white px-2 py-1 text-[11px]"
                              />
                            </div>
                          ))
                        )}
                      </div>

                      <div className="rounded-xl border border-indigo-100 bg-white p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                            Projects ({reviewDraft.projects.length})
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setReviewDraft({
                                ...reviewDraft,
                                projects: [
                                  ...reviewDraft.projects,
                                  { name: "", description: "", techStack: [] },
                                ],
                              })
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-700 hover:underline"
                          >
                            <Plus className="h-3 w-3" /> Add
                          </button>
                        </div>
                        {reviewDraft.projects.length === 0 ? (
                          <div className="text-xs text-zinc-400">No projects extracted.</div>
                        ) : (
                          reviewDraft.projects.map((pr, idx) => (
                            <div
                              key={idx}
                              className="space-y-1.5 rounded-lg border border-stone-200 bg-[#FAF9F7] p-2.5"
                            >
                              <div className="flex gap-1.5">
                                <input
                                  value={pr.name}
                                  placeholder="Project Name"
                                  onChange={(e) => {
                                    const next = [...reviewDraft.projects];
                                    next[idx] = { ...next[idx], name: e.target.value };
                                    setReviewDraft({ ...reviewDraft, projects: next });
                                  }}
                                  className="flex-1 rounded border border-stone-200 bg-white px-2 py-1 text-xs font-medium"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setReviewDraft({
                                      ...reviewDraft,
                                      projects: reviewDraft.projects.filter((_, i) => i !== idx),
                                    })
                                  }
                                  className="text-zinc-400 hover:text-rose-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <textarea
                                rows={2}
                                value={pr.description}
                                placeholder="Project description"
                                onChange={(e) => {
                                  const next = [...reviewDraft.projects];
                                  next[idx] = { ...next[idx], description: e.target.value };
                                  setReviewDraft({ ...reviewDraft, projects: next });
                                }}
                                className="w-full rounded border border-stone-200 bg-white px-2 py-1 text-[11px]"
                              />
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* 6. Certifications & 7. Professional Interests */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-xl border border-indigo-100 bg-white p-4 space-y-2">
                        <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                          Certifications ({reviewDraft.certifications.length})
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {reviewDraft.certifications.map((cert, idx) => (
                            <span
                              key={`${cert}-${idx}`}
                              className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-[#FAF9F7] px-2.5 py-0.5 text-[11px] text-zinc-700"
                            >
                              {cert}
                              <button
                                type="button"
                                onClick={() =>
                                  setReviewDraft({
                                    ...reviewDraft,
                                    certifications: reviewDraft.certifications.filter(
                                      (_, i) => i !== idx
                                    ),
                                  })
                                }
                                className="text-zinc-400 hover:text-zinc-900"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                        <div className="flex gap-2 pt-1">
                          <input
                            value={reviewCertInput}
                            onChange={(e) => setReviewCertInput(e.target.value)}
                            placeholder="Add certification..."
                            className="flex-1 rounded-lg border border-stone-200 bg-[#FAF9F7] px-2.5 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!reviewCertInput.trim()) return;
                              setReviewDraft({
                                ...reviewDraft,
                                certifications: [
                                  ...reviewDraft.certifications,
                                  reviewCertInput.trim(),
                                ],
                              });
                              setReviewCertInput("");
                            }}
                            className="rounded-lg border border-stone-200 px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-stone-50"
                          >
                            Add
                          </button>
                        </div>
                      </div>

                      <div className="rounded-xl border border-indigo-100 bg-white p-4 space-y-2">
                        <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                          Professional Interests ({reviewDraft.careerInterests.length})
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {reviewDraft.careerInterests.map((intr, idx) => (
                            <span
                              key={`${intr}-${idx}`}
                              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800"
                            >
                              {intr}
                              <button
                                type="button"
                                onClick={() =>
                                  setReviewDraft({
                                    ...reviewDraft,
                                    careerInterests: reviewDraft.careerInterests.filter(
                                      (_, i) => i !== idx
                                    ),
                                  })
                                }
                                className="text-emerald-500 hover:text-emerald-900"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                        <div className="flex gap-2 pt-1">
                          <input
                            value={reviewInterestInput}
                            onChange={(e) => setReviewInterestInput(e.target.value)}
                            placeholder="Add interest..."
                            className="flex-1 rounded-lg border border-stone-200 bg-[#FAF9F7] px-2.5 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!reviewInterestInput.trim()) return;
                              setReviewDraft({
                                ...reviewDraft,
                                careerInterests: [
                                  ...reviewDraft.careerInterests,
                                  reviewInterestInput.trim(),
                                ],
                              });
                              setReviewInterestInput("");
                            }}
                            className="rounded-lg border border-stone-200 px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-stone-50"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* STEP 2: Personal Details & Education */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Confirm your personal details
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Used to introduce you accurately in generated emails and verify your test sends.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-zinc-600">Full Name</label>
                  <input
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-600">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-600">Phone Number</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Not provided"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-600">Location</label>
                  <input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="City / Country"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-600">Headline</label>
                  <input
                    value={form.headline}
                    onChange={(e) => setForm({ ...form, headline: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-600">GitHub URL</label>
                  <input
                    value={form.githubUrl}
                    onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                    placeholder="https://github.com/username"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-zinc-600">LinkedIn URL</label>
                  <input
                    value={form.linkedinUrl}
                    onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                    placeholder="https://linkedin.com/in/username"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-zinc-600">
                  Short professional introduction
                </label>
                <textarea
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="border-t border-stone-100 pt-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-zinc-900">Education</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        educations: [
                          ...form.educations,
                          {
                            institution: "",
                            degree: "",
                            fieldOfStudy: "",
                            graduationYear: null,
                            cgpa: "",
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add education
                  </button>
                </div>
                {form.educations.map((edu, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-4 space-y-2.5"
                  >
                    <div className="flex gap-2">
                      <input
                        placeholder="University / Institution"
                        value={edu.institution}
                        onChange={(e) => {
                          const next = [...form.educations];
                          next[idx] = { ...next[idx], institution: e.target.value };
                          setForm({ ...form, educations: next });
                        }}
                        className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            educations: form.educations.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-zinc-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <input
                        placeholder="Degree & Branch"
                        value={edu.degree}
                        onChange={(e) => {
                          const next = [...form.educations];
                          next[idx] = { ...next[idx], degree: e.target.value };
                          setForm({ ...form, educations: next });
                        }}
                        className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs sm:col-span-1"
                      />
                      <input
                        type="number"
                        placeholder="Graduation Year"
                        value={edu.graduationYear ?? ""}
                        onChange={(e) => {
                          const next = [...form.educations];
                          next[idx] = {
                            ...next[idx],
                            graduationYear: e.target.value ? Number(e.target.value) : null,
                          };
                          setForm({ ...form, educations: next });
                        }}
                        className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="CGPA (e.g. 8.6/10)"
                        value={edu.cgpa}
                        onChange={(e) => {
                          const next = [...form.educations];
                          next[idx] = { ...next[idx], cgpa: e.target.value };
                          setForm({ ...form, educations: next });
                        }}
                        className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Skills, Experience, Projects, Certifications */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Review your skills, experience & certifications
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Skills and projects directly power compatibility scoring and personalized drafts.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-zinc-900">
                  Technical skills ({form.skills.length})
                </h3>
                <div className="flex gap-2">
                  <input
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (newSkill.trim()) {
                          setForm({
                            ...form,
                            skills: [
                              ...form.skills,
                              { name: newSkill.trim(), category: "Technical" },
                            ],
                          });
                          setNewSkill("");
                        }
                      }
                    }}
                    placeholder="Add a skill (e.g. PyTorch, Go, Kubernetes)"
                    className="flex-1 rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                  <MotionButton
                    type="button"
                    onClick={() => {
                      if (newSkill.trim()) {
                        setForm({
                          ...form,
                          skills: [
                            ...form.skills,
                            { name: newSkill.trim(), category: "Technical" },
                          ],
                        });
                        setNewSkill("");
                      }
                    }}
                    className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    Add skill
                  </MotionButton>
                </div>
                <motion.div layout className="flex flex-wrap gap-1.5">
                  <AnimatePresence mode="popLayout">
                    {form.skills.map((s, idx) => (
                      <motion.span
                        layout
                        key={`${s.name}-${idx}`}
                        initial={{ opacity: 0, scale: 0.88 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85 }}
                        transition={{ duration: 0.16, delay: Math.min(idx * 0.015, 0.2) }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50/70 px-3 py-1 text-xs font-medium text-indigo-800"
                      >
                        {s.name}
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              skills: form.skills.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-indigo-400 hover:text-indigo-900"
                        >
                          ×
                        </button>
                      </motion.span>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </div>

              <div className="grid grid-cols-1 gap-6 border-t border-stone-100 pt-5 md:grid-cols-2">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-zinc-900">Internships & work</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          experiences: [
                            ...form.experiences,
                            {
                              company: "",
                              role: "",
                              duration: "",
                              description: "",
                              isInternship: true,
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  </div>
                  {form.experiences.map((exp, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-3.5 space-y-2"
                    >
                      <div className="flex gap-2">
                        <input
                          placeholder="Role"
                          value={exp.role}
                          onChange={(e) => {
                            const next = [...form.experiences];
                            next[idx] = { ...next[idx], role: e.target.value };
                            setForm({ ...form, experiences: next });
                          }}
                          className="flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium"
                        />
                        <input
                          placeholder="Company"
                          value={exp.company}
                          onChange={(e) => {
                            const next = [...form.experiences];
                            next[idx] = { ...next[idx], company: e.target.value };
                            setForm({ ...form, experiences: next });
                          }}
                          className="flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              experiences: form.experiences.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-zinc-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="What did you build?"
                        value={exp.description}
                        onChange={(e) => {
                          const next = [...form.experiences];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setForm({ ...form, experiences: next });
                        }}
                        className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-zinc-900">Projects</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          projects: [
                            ...form.projects,
                            { name: "", description: "", techStack: [] },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  </div>
                  {form.projects.map((proj, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-3.5 space-y-2"
                    >
                      <div className="flex gap-2">
                        <input
                          placeholder="Project name"
                          value={proj.name}
                          onChange={(e) => {
                            const next = [...form.projects];
                            next[idx] = { ...next[idx], name: e.target.value };
                            setForm({ ...form, projects: next });
                          }}
                          className="flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              projects: form.projects.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-zinc-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Short description"
                        value={proj.description}
                        onChange={(e) => {
                          const next = [...form.projects];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setForm({ ...form, projects: next });
                        }}
                        className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Tech stack (comma-separated)"
                        value={proj.techStack.join(", ")}
                        onChange={(e) => {
                          const next = [...form.projects];
                          next[idx] = {
                            ...next[idx],
                            techStack: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          };
                          setForm({ ...form, projects: next });
                        }}
                        className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications Section */}
              <div className="border-t border-stone-100 pt-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-indigo-700" />
                  <h3 className="text-sm font-semibold text-zinc-900">
                    Certifications ({form.certifications.length})
                  </h3>
                </div>
                <div className="flex gap-2">
                  <input
                    value={newCert}
                    onChange={(e) => setNewCert(e.target.value)}
                    placeholder="Add a certification (e.g. AWS Certified Cloud Practitioner)"
                    className="flex-1 rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-xs focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newCert.trim()) return;
                      setForm({
                        ...form,
                        certifications: [...form.certifications, newCert.trim()],
                      });
                      setNewCert("");
                    }}
                    className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-stone-50"
                  >
                    Add certification
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {form.certifications.map((cert, idx) => (
                    <span
                      key={`${cert}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-[#FAF9F7] px-3 py-1 text-xs text-zinc-700"
                    >
                      {cert}
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            certifications: form.certifications.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-zinc-400 hover:text-zinc-900"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Career Interests & Target Roles */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Choose career interests
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Select focus areas and target internship or engineering roles.
                </p>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Engineering & AI interests
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {Array.from(new Set([...SUGGESTED_INTERESTS, ...form.careerInterests])).map(
                    (item) => {
                      const active = form.careerInterests.includes(item);
                      return (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          key={item}
                          type="button"
                          onClick={() => toggleArrayChip("careerInterests", item)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? "border-indigo-300 bg-indigo-50 text-indigo-800"
                              : "border-stone-200 bg-[#FAF9F7] text-zinc-600 hover:border-stone-300"
                          }`}
                        >
                          {active ? "✓ " : "+ "}
                          {item}
                        </motion.button>
                      );
                    }
                  )}
                </div>

                <div className="mt-3 flex max-w-md gap-2">
                  <input
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    placeholder="Add custom interest..."
                    className="flex-1 rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newInterest.trim()) {
                        toggleArrayChip("careerInterests", newInterest.trim());
                        setNewInterest("");
                      }
                    }}
                    className="rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-stone-50"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="border-t border-stone-100 pt-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Target roles
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {Array.from(new Set([...SUGGESTED_ROLES, ...form.preferredRoles])).map((role) => {
                    const active = form.preferredRoles.includes(role);
                    return (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        key={role}
                        type="button"
                        onClick={() => toggleArrayChip("preferredRoles", role)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                            : "border-stone-200 bg-[#FAF9F7] text-zinc-600 hover:border-stone-300"
                        }`}
                      >
                        {active ? "✓ " : "+ "}
                        {role}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Industries & Locations */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Choose preferred startup industries
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Select the startup sectors and Indian tech hubs you want prioritized.
                </p>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Startup industries
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {STARTUP_INDUSTRIES.map((ind) => {
                    const active = form.preferredDomains.includes(ind);
                    return (
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        key={ind}
                        type="button"
                        onClick={() => toggleArrayChip("preferredDomains", ind)}
                        className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-medium transition-colors ${
                          active
                            ? "border-indigo-300 bg-indigo-50/70 text-indigo-900"
                            : "border-stone-200 bg-[#FAF9F7] text-zinc-700 hover:border-stone-300"
                        }`}
                      >
                        <span>{ind}</span>
                        {active && <CheckCircle2 className="h-4 w-4 text-indigo-700" />}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-stone-100 pt-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Preferred locations
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {Array.from(new Set([...SUGGESTED_LOCATIONS, ...form.preferredLocations])).map(
                    (loc) => {
                      const active = form.preferredLocations.includes(loc);
                      return (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          key={loc}
                          type="button"
                          onClick={() => toggleArrayChip("preferredLocations", loc)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? "border-indigo-300 bg-indigo-50 text-indigo-800"
                              : "border-stone-200 bg-[#FAF9F7] text-zinc-600 hover:border-stone-300"
                          }`}
                        >
                          {active ? "✓ " : "+ "}
                          {loc}
                        </motion.button>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: Final Review */}
          {step === 6 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Review your profile
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Saving updates your profile in PostgreSQL and recalculates compatibility scores
                  across all 176 Indian startup founders.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-4 space-y-1.5 text-xs">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Identity & Education
                  </div>
                  <div className="text-sm font-semibold text-zinc-900">
                    {form.fullName || "Not provided"}
                  </div>
                  <div className="text-zinc-600">
                    {form.email || "Not provided"}
                    {form.phone ? ` · ${form.phone}` : ""}
                    {form.location ? ` · ${form.location}` : ""}
                  </div>
                  {form.educations.length > 0 ? (
                    form.educations.map((ed, i) => (
                      <div key={i} className="pt-1 text-zinc-700">
                        {ed.degree} — {ed.institution}
                        {ed.graduationYear ? ` (${ed.graduationYear})` : ""}
                        {ed.cgpa ? ` · ${ed.cgpa}` : ""}
                      </div>
                    ))
                  ) : (
                    <div className="pt-1 text-zinc-400">No education entries</div>
                  )}
                </div>

                <div className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-4 space-y-2 text-xs">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Targeting & Certifications
                  </div>
                  <div>
                    <span className="font-medium text-zinc-700">Roles: </span>
                    <span className="text-zinc-600">
                      {form.preferredRoles.join(", ") || "None selected"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-zinc-700">Industries: </span>
                    <span className="text-zinc-600">
                      {form.preferredDomains.join(", ") || "None selected"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-zinc-700">Interests: </span>
                    <span className="text-zinc-600">
                      {form.careerInterests.join(", ") || "None selected"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-zinc-700">Certifications: </span>
                    <span className="text-zinc-600">
                      {form.certifications.join(", ") || "None listed"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-4 text-xs space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Skills ({form.skills.length}) · Experience ({form.experiences.length}) · Projects (
                  {form.projects.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {form.skills.map((s, idx) => (
                    <span
                      key={`${s.name}-${idx}`}
                      className="rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-zinc-700"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
                <div className="pt-2 text-zinc-700">
                  Projects: {form.projects.map((p) => p.name).join(" · ") || "None"}
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-stone-100 pt-5">
            <MotionButton
              type="button"
              disabled={step === 1}
              onClick={() => goToStep(Math.max(1, step - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-stone-50 disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </MotionButton>

            <div className="flex items-center gap-2.5">
              {step < STEPS.length ? (
                <MotionButton
                  type="button"
                  onClick={() => goToStep(Math.min(STEPS.length, step + 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  Continue <ArrowRight className="h-3.5 w-3.5" />
                </MotionButton>
              ) : (
                <MotionButton
                  type="button"
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-800 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving & recomputing..." : "Save profile & update matches"}
                </MotionButton>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
