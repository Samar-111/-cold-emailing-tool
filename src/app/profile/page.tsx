"use client";

import React, { useEffect, useState } from "react";
import {
  UploadCloud,
  CheckCircle2,
  Plus,
  Trash2,
  Sparkles,
  AlertCircle,
  FileText,
  Save,
} from "lucide-react";
import type { ParsedResumeData } from "@/lib/types";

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

export default function ProfilePage() {
  const [form, setForm] = useState<ProfileFormState | null>(null);
  const [completion, setCompletion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parsedPreview, setParsedPreview] = useState<{
    fileName: string;
    parsed: ParsedResumeData;
  } | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // Input helpers for chips
  const [newSkill, setNewSkill] = useState("");
  const [newInterest, setNewInterest] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newDomain, setNewDomain] = useState("");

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
          text: `Parsed "${data.fileName}" using ${data.parsed.engine}. Review extracted fields below before applying.`,
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Error uploading resume file." });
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
    setFeedback({
      type: "success",
      text: "Extracted fields applied to the editor. Click Save Profile to persist and recompute founder matches.",
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          onboardingComplete: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Failed to save profile." });
      } else {
        setCompletion(data.completion);
        setFeedback({
          type: "success",
          text: `Profile saved! Recomputed compatibility scores for ${data.recomputedMatches} founders.`,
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
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="h-36 animate-pulse rounded-xl bg-slate-200/70" />
        <div className="h-96 animate-pulse rounded-xl bg-slate-200/70" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            My Profile & Resume Onboarding
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload a PDF/DOCX resume or edit your structured background. Saving recalculates
            compatibility scores for all Indian startup founders.
          </p>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700">
          Profile Completeness: <span className="font-semibold">{completion}%</span>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-4 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Resume Upload & Extraction Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <FileText className="h-4 w-4 text-indigo-600" />
              Resume Upload & Local Extraction
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Supports PDF, DOCX, and TXT up to 5 MB. Uses local PyPDF/pdfplumber and
              mammoth/python-docx parsing—no paid APIs and never fabricates missing fields.
            </p>
          </div>
          {form.resumeFileName && (
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
              Last uploaded: {form.resumeFileName}
            </span>
          )}
        </div>

        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/30">
          <UploadCloud className="h-8 w-8 text-indigo-600" />
          <span className="mt-2 text-sm font-medium text-slate-800">
            {parsing ? "Extracting structured background..." : "Click to upload resume (PDF or DOCX)"}
          </span>
          <span className="mt-1 text-xs text-slate-500">Maximum file size 5 MB</span>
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
        </label>

        {/* Extracted Confirmation Panel */}
        {parsedPreview && (
          <div className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50/50 p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-indigo-950">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  Confirm Extracted Details ({parsedPreview.fileName})
                </h3>
                <p className="text-xs text-indigo-700">
                  Review what was detected in your resume before applying it to your profile.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => applyParsedResume("merge")}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  Merge New Fields
                </button>
                <button
                  type="button"
                  onClick={() => applyParsedResume("replace")}
                  className="rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                >
                  Replace Profile
                </button>
                <button
                  type="button"
                  onClick={() => setParsedPreview(null)}
                  className="rounded-lg px-2 py-1.5 text-xs text-slate-500 hover:text-slate-800"
                >
                  Dismiss
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 text-xs md:grid-cols-3">
              <div className="rounded-lg border border-indigo-100 bg-white p-3">
                <div className="font-semibold text-slate-800">Identity & Education</div>
                <div className="mt-1 space-y-1 text-slate-600">
                  <div>Name: {parsedPreview.parsed.fullName || "Not detected"}</div>
                  <div>Email: {parsedPreview.parsed.email || "Not detected"}</div>
                  <div>
                    Education:{" "}
                    {parsedPreview.parsed.educations[0]?.institution || "Not detected"}
                  </div>
                </div>
              </div>
              <div className="rounded-lg border border-indigo-100 bg-white p-3">
                <div className="font-semibold text-slate-800">
                  Detected Skills ({parsedPreview.parsed.skills.length})
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {parsedPreview.parsed.skills.slice(0, 12).map((s) => (
                    <span
                      key={s.name}
                      className="rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-indigo-100 bg-white p-3">
                <div className="font-semibold text-slate-800">
                  Projects ({parsedPreview.parsed.projects.length}) & Experience (
                  {parsedPreview.parsed.experiences.length})
                </div>
                <div className="mt-1 space-y-1 text-slate-600">
                  {parsedPreview.parsed.projects.slice(0, 3).map((pr) => (
                    <div key={pr.name} className="truncate">
                      • {pr.name}
                    </div>
                  ))}
                  {parsedPreview.parsed.experiences.slice(0, 2).map((ex) => (
                    <div key={`${ex.company}-${ex.role}`} className="truncate">
                      • {ex.role} ({ex.company})
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Editable Profile Form */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Basic Details */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Basic Information</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-600">Full Name</label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Email (used for own test sends)
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Location</label>
                <input
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Headline</label>
                <input
                  value={form.headline}
                  onChange={(e) => setForm({ ...form, headline: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">GitHub URL</label>
                <input
                  value={form.githubUrl}
                  onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                  placeholder="https://github.com/username"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">LinkedIn URL</label>
                <input
                  value={form.linkedinUrl}
                  onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                  placeholder="https://linkedin.com/in/username"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                Professional Introduction
              </label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Education */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Education</h2>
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
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Education
              </button>
            </div>
            <div className="space-y-3">
              {form.educations.map((edu, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      placeholder="University / Institution"
                      value={edu.institution}
                      onChange={(e) => {
                        const next = [...form.educations];
                        next[idx].institution = e.target.value;
                        setForm({ ...form, educations: next });
                      }}
                      className="w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          educations: form.educations.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <input
                    placeholder="Degree & Branch"
                    value={edu.degree}
                    onChange={(e) => {
                      const next = [...form.educations];
                      next[idx].degree = e.target.value;
                      setForm({ ...form, educations: next });
                    }}
                    className="w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Graduation Year"
                      value={edu.graduationYear ?? ""}
                      onChange={(e) => {
                        const next = [...form.educations];
                        next[idx].graduationYear = e.target.value ? Number(e.target.value) : null;
                        setForm({ ...form, educations: next });
                      }}
                      className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      placeholder="CGPA (e.g. 8.63/10)"
                      value={edu.cgpa}
                      onChange={(e) => {
                        const next = [...form.educations];
                        next[idx].cgpa = e.target.value;
                        setForm({ ...form, educations: next });
                      }}
                      className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Skills & Career Preferences */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Technical Skills ({form.skills.length})
            </h2>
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
                        skills: [...form.skills, { name: newSkill.trim(), category: "Technical" }],
                      });
                      setNewSkill("");
                    }
                  }
                }}
                placeholder="Add skill (e.g. PyTorch, Go, Kubernetes)"
                className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (newSkill.trim()) {
                    setForm({
                      ...form,
                      skills: [...form.skills, { name: newSkill.trim(), category: "Technical" }],
                    });
                    setNewSkill("");
                  }
                }}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {form.skills.map((s, idx) => (
                <span
                  key={`${s.name}-${idx}`}
                  className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700"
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
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Career Interests, Domains & Target Roles
            </h2>

            {/* Career Interests */}
            <div>
              <label className="text-xs font-medium text-slate-600">Career Interests</label>
              <div className="mt-1 flex gap-2">
                <input
                  value={newInterest}
                  onChange={(e) => setNewInterest(e.target.value)}
                  placeholder="Add interest (e.g. AI Agents)"
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newInterest.trim()) {
                      setForm({
                        ...form,
                        careerInterests: [...form.careerInterests, newInterest.trim()],
                      });
                      setNewInterest("");
                    }
                  }}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
                >
                  Add
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {form.careerInterests.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-700"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          careerInterests: form.careerInterests.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-slate-400 hover:text-slate-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Preferred Roles */}
            <div>
              <label className="text-xs font-medium text-slate-600">Preferred Roles</label>
              <div className="mt-1 flex gap-2">
                <input
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="Add target role"
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newRole.trim()) {
                      setForm({
                        ...form,
                        preferredRoles: [...form.preferredRoles, newRole.trim()],
                      });
                      setNewRole("");
                    }
                  }}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
                >
                  Add
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {form.preferredRoles.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs text-emerald-700"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          preferredRoles: form.preferredRoles.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-emerald-500 hover:text-emerald-900"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Preferred Startup Domains */}
            <div>
              <label className="text-xs font-medium text-slate-600">
                Preferred Startup Domains
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                  placeholder="Add domain (e.g. Fintech, SaaS)"
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newDomain.trim()) {
                      setForm({
                        ...form,
                        preferredDomains: [...form.preferredDomains, newDomain.trim()],
                      });
                      setNewDomain("");
                    }
                  }}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
                >
                  Add
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {form.preferredDomains.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs text-sky-700"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          preferredDomains: form.preferredDomains.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-sky-500 hover:text-sky-900"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Experiences & Projects */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Internships & Experience
              </h2>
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
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Experience
              </button>
            </div>
            {form.experiences.map((exp, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2"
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
                    className="flex-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium"
                  />
                  <input
                    placeholder="Company"
                    value={exp.company}
                    onChange={(e) => {
                      const next = [...form.experiences];
                      next[idx].company = e.target.value;
                      setForm({ ...form, experiences: next });
                    }}
                    className="flex-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        experiences: form.experiences.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Summary of work & tech used"
                  value={exp.description}
                  onChange={(e) => {
                    const next = [...form.experiences];
                    next[idx].description = e.target.value;
                    setForm({ ...form, experiences: next });
                  }}
                  className="w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Projects</h2>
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
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Project
              </button>
            </div>
            {form.projects.map((proj, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2"
              >
                <div className="flex gap-2">
                  <input
                    placeholder="Project Name"
                    value={proj.name}
                    onChange={(e) => {
                      const next = [...form.projects];
                      next[idx].name = e.target.value;
                      setForm({ ...form, projects: next });
                    }}
                    className="flex-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        projects: form.projects.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Project description"
                  value={proj.description}
                  onChange={(e) => {
                    const next = [...form.projects];
                    next[idx].description = e.target.value;
                    setForm({ ...form, projects: next });
                  }}
                  className="w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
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
                  className="w-full rounded border border-slate-200 bg-white px-2.5 py-1 text-xs"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving & Recomputing Matches..." : "Save Profile & Update Matches"}
          </button>
        </div>
      </form>
    </div>
  );
}
