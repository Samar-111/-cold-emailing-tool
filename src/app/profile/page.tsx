"use client";

import React, { useEffect, useState } from "react";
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
  resumeFileName: string | null;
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
  { id: 1, title: "Upload resume", short: "Resume" },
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

export default function ProfileOnboardingPage() {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [form, setForm] = useState<ProfileFormState | null>(null);
  const [completion, setCompletion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [parsedPreview, setParsedPreview] = useState<{
    fileName: string;
    parsed: ParsedResumeData;
  } | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const [newSkill, setNewSkill] = useState("");
  const [newInterest, setNewInterest] = useState("");

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => {
        setForm({
          fullName: d.fullName || "",
          email: d.email || "",
          location: d.location || "India",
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
          resumeFileName: d.resumeFileName || null,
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
      .catch(() => setLoading(false));
  }, []);

  function goToStep(nextStep: number) {
    setDirection(nextStep >= step ? 1 : -1);
    setStep(nextStep);
  }

  async function handleResumeUpload(file: File) {
    setParsing(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/resume/parse", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Resume parsing failed." });
      } else {
        setParsedPreview({ fileName: data.fileName, parsed: data.parsed });
        setFeedback({
          type: "success",
          text: `Extracted structured profile from "${data.fileName}" (${data.parsed.engine}).`,
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Error uploading resume." });
    } finally {
      setParsing(false);
    }
  }

  function applyParsedResume(mode: "merge" | "replace") {
    if (!form || !parsedPreview) return;
    const p = parsedPreview.parsed;

    const existingSkillMap = new Map(form.skills.map((s) => [s.name.toLowerCase(), s]));
    if (mode === "replace") existingSkillMap.clear();
    for (const sk of p.skills) {
      if (!existingSkillMap.has(sk.name.toLowerCase())) {
        existingSkillMap.set(sk.name.toLowerCase(), sk);
      }
    }

    setForm({
      ...form,
      fullName: p.fullName && mode === "replace" ? p.fullName : form.fullName || p.fullName || "",
      email: p.email && mode === "replace" ? p.email : form.email || p.email || "",
      location: p.location || form.location,
      githubUrl: p.githubUrl || form.githubUrl,
      linkedinUrl: p.linkedinUrl || form.linkedinUrl,
      bio: p.bio && mode === "replace" ? p.bio : form.bio || p.bio || "",
      resumeFileName: parsedPreview.fileName,
      skills: Array.from(existingSkillMap.values()),
      educations:
        mode === "replace" && p.educations.length > 0
          ? p.educations.map((e) => ({
              institution: e.institution,
              degree: e.degree,
              fieldOfStudy: e.fieldOfStudy || "",
              graduationYear: e.graduationYear,
              cgpa: e.cgpa || "",
            }))
          : form.educations,
      experiences:
        mode === "replace" && p.experiences.length > 0
          ? p.experiences.map((e) => ({
              company: e.company,
              role: e.role,
              duration: e.duration || "",
              description: e.description || "",
              isInternship: e.isInternship,
            }))
          : form.experiences,
      projects:
        mode === "replace" && p.projects.length > 0
          ? p.projects.map((pr) => ({
              name: pr.name,
              description: pr.description || "",
              techStack: pr.techStack,
            }))
          : form.projects,
      careerInterests:
        mode === "replace" && p.careerInterests.length > 0
          ? p.careerInterests
          : Array.from(new Set([...form.careerInterests, ...p.careerInterests])),
      preferredRoles:
        mode === "replace" && p.preferredRoles.length > 0
          ? p.preferredRoles
          : Array.from(new Set([...form.preferredRoles, ...p.preferredRoles])),
    });
    setParsedPreview(null);
    goToStep(2);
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
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, onboardingComplete: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Could not save profile." });
      } else {
        setCompletion(data.completion);
        setFeedback({
          type: "success",
          text: `Profile saved (${data.completion}% complete) and recomputed matches across ${data.recomputedMatches} founders.`,
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Network error saving profile." });
    } finally {
      setSaving(false);
    }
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
          <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700">
            Saved completeness:{" "}
            <span className="font-mono font-semibold text-indigo-700">{completion}%</span>
          </div>
        </div>
      </Reveal>

      {/* Animated Progress Stepper */}
      <div className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-xs">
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
          className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs sm:p-8"
        >
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Upload your resume
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                  Drag and drop a PDF or DOCX resume (up to 5 MB). Extracted locally using
                  pdfplumber / mammoth—never sent to paid APIs and never inventing missing fields.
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
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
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
                  {parsing ? "Reading your resume..." : "Drop your resume here, or click to browse"}
                </span>
                <span className="mt-1 text-xs text-zinc-500">PDF, DOCX, or TXT · Max 5 MB</span>
                {form.resumeFileName && (
                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1 text-[11px] text-zinc-600">
                    <FileText className="h-3 w-3 text-indigo-600" />
                    Current file: {form.resumeFileName}
                  </span>
                )}
                <input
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

              <AnimatePresence>
                {parsedPreview && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 space-y-4"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-2 text-sm font-semibold text-indigo-950">
                        <Sparkles className="h-4 w-4 text-indigo-700" />
                        What FounderReach read from {parsedPreview.fileName}
                      </div>
                      <div className="flex gap-2">
                        <MotionButton
                          type="button"
                          onClick={() => applyParsedResume("merge")}
                          className="rounded-xl bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                        >
                          Merge & Continue →
                        </MotionButton>
                        <MotionButton
                          type="button"
                          onClick={() => applyParsedResume("replace")}
                          className="rounded-xl border border-indigo-300 bg-white px-3.5 py-1.5 text-xs font-medium text-indigo-800 hover:bg-indigo-50"
                        >
                          Replace Profile →
                        </MotionButton>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                      <div className="rounded-xl border border-indigo-100 bg-white p-3">
                        <div className="font-semibold text-zinc-800">Identity</div>
                        <div className="mt-1 text-zinc-600">
                          {parsedPreview.parsed.fullName || "Not detected"}
                        </div>
                        <div className="text-zinc-500">
                          {parsedPreview.parsed.educations[0]?.institution || "Education not listed"}
                        </div>
                      </div>
                      <div className="rounded-xl border border-indigo-100 bg-white p-3">
                        <div className="font-semibold text-zinc-800">
                          Skills ({parsedPreview.parsed.skills.length})
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {parsedPreview.parsed.skills.slice(0, 8).map((s) => (
                            <span
                              key={s.name}
                              className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700"
                            >
                              {s.name}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-xl border border-indigo-100 bg-white p-3">
                        <div className="font-semibold text-zinc-800">Projects & Experience</div>
                        <div className="mt-1 text-zinc-600">
                          {parsedPreview.parsed.projects.length} projects ·{" "}
                          {parsedPreview.parsed.experiences.length} experiences
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* STEP 2 */}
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
                  <label className="text-xs font-medium text-zinc-600">Location</label>
                  <input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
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
                <div>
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
                            graduationYear: 2027,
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
                          next[idx].institution = e.target.value;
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
                          next[idx].degree = e.target.value;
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
                          next[idx].graduationYear = e.target.value ? Number(e.target.value) : null;
                          setForm({ ...form, educations: next });
                        }}
                        className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="CGPA (e.g. 8.63/10)"
                        value={edu.cgpa}
                        onChange={(e) => {
                          const next = [...form.educations];
                          next[idx].cgpa = e.target.value;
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

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Review your skills and experience
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Skills and projects directly power the 30% Skill Compatibility and 20% Experience
                  Compatibility weights.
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
                        key={s.name}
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
                              duration: "Internship",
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
                            next[idx].role = e.target.value;
                            setForm({ ...form, experiences: next });
                          }}
                          className="flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium"
                        />
                        <input
                          placeholder="Company"
                          value={exp.company}
                          onChange={(e) => {
                            const next = [...form.experiences];
                            next[idx].company = e.target.value;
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
                          next[idx].description = e.target.value;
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
                            next[idx].name = e.target.value;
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
                          next[idx].description = e.target.value;
                          setForm({ ...form, projects: next });
                        }}
                        className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Tech stack (comma-separated)"
                        value={proj.techStack.join(", ")}
                        onChange={(e) => {
                          const next = [...form.projects];
                          next[idx].techStack = e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean);
                          setForm({ ...form, projects: next });
                        }}
                        className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4 */}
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

          {/* STEP 5 */}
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

          {/* STEP 6 */}
          {step === 6 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Review your profile
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Saving updates your profile in SQLite and recalculates compatibility scores for
                  all 176 Indian startup founders.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-4 space-y-1.5 text-xs">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Identity & Education
                  </div>
                  <div className="text-sm font-semibold text-zinc-900">{form.fullName}</div>
                  <div className="text-zinc-600">
                    {form.email} · {form.location}
                  </div>
                  {form.educations[0] && (
                    <div className="pt-1 text-zinc-700">
                      {form.educations[0].degree} — {form.educations[0].institution} (
                      {form.educations[0].graduationYear}) · CGPA {form.educations[0].cgpa}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-4 space-y-2 text-xs">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Targeting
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
                </div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-4 text-xs space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Skills ({form.skills.length}) & Projects ({form.projects.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {form.skills.map((s) => (
                    <span
                      key={s.name}
                      className="rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-zinc-700"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
                <div className="pt-2 text-zinc-700">
                  Projects: {form.projects.map((p) => p.name).join(" · ")}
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
