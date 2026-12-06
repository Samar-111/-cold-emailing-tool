import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import {
  computeProfileCompletion,
  getActiveUser,
  isDemoProfile,
  safeJsonParse,
} from "@/lib/default-user";
import { recomputeUserMatches } from "@/lib/recompute-matches";

const ProfileUpdateSchema = z.object({
  fullName: z.string().min(1, "Full name is required").max(120),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().max(40).optional().nullable(),
  location: z.string().max(120).optional().default(""),
  headline: z.string().max(200).optional().nullable(),
  bio: z.string().max(2500).optional().nullable(),
  githubUrl: z.string().max(300).optional().nullable(),
  linkedinUrl: z.string().max(300).optional().nullable(),
  portfolioUrl: z.string().max(300).optional().nullable(),
  preferredDomains: z.array(z.string()).default([]),
  preferredRoles: z.array(z.string()).default([]),
  preferredLocations: z.array(z.string()).default([]),
  preferredStages: z.array(z.string()).default([]),
  careerInterests: z.array(z.string()).default([]),
  achievements: z.array(z.string()).default([]),
  certifications: z.array(z.string()).default([]),
  resumeFileName: z.string().optional().nullable(),
  resumeText: z.string().optional().nullable(),
  onboardingComplete: z.boolean().optional(),
  clearDrafts: z.boolean().optional(),
  educations: z
    .array(
      z.object({
        institution: z.string().min(1),
        degree: z.string().min(1),
        fieldOfStudy: z.string().optional().nullable(),
        graduationYear: z.number().int().min(1980).max(2040).optional().nullable(),
        cgpa: z.string().optional().nullable(),
      })
    )
    .default([]),
  experiences: z
    .array(
      z.object({
        company: z.string().min(1),
        role: z.string().min(1),
        duration: z.string().optional().nullable(),
        description: z.string().optional().nullable(),
        isInternship: z.boolean().default(true),
      })
    )
    .default([]),
  projects: z
    .array(
      z.object({
        name: z.string().min(1),
        description: z.string().optional().nullable(),
        techStack: z.array(z.string()).default([]),
        url: z.string().optional().nullable(),
      })
    )
    .default([]),
  skills: z
    .array(
      z.object({
        name: z.string().min(1),
        category: z.string().default("Technical"),
      })
    )
    .default([]),
});

export async function GET() {
  try {
    const user = await getActiveUser();
    if (!user || !user.profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }
    const p = user.profile;
    return NextResponse.json(
      {
        id: p.id,
        userId: user.id,
        isDemo: isDemoProfile(user),
        fullName: p.fullName,
        email: p.email,
        phone: p.phone,
        location: p.location,
        headline: p.headline,
        bio: p.bio,
        githubUrl: p.githubUrl,
        linkedinUrl: p.linkedinUrl,
        portfolioUrl: p.portfolioUrl,
        preferredDomains: safeJsonParse<string[]>(p.preferredDomains, []),
        preferredRoles: safeJsonParse<string[]>(p.preferredRoles, []),
        preferredLocations: safeJsonParse<string[]>(p.preferredLocations, []),
        preferredStages: safeJsonParse<string[]>(p.preferredStages, []),
        careerInterests: safeJsonParse<string[]>(p.careerInterests, []),
        achievements: safeJsonParse<string[]>(p.achievements, []),
        certifications: safeJsonParse<string[]>(p.certifications, []),
        resumeFileName: p.resumeFileName,
        onboardingComplete: p.onboardingComplete,
        completion: computeProfileCompletion(p),
        educations: p.educations,
        experiences: p.experiences,
        projects: p.projects.map((proj) => ({
          ...proj,
          techStack: safeJsonParse<string[]>(proj.techStack, []),
        })),
        skills: p.skills,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getActiveUser();
    if (!user || !user.profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = ProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Validation failed";
      return NextResponse.json(
        { error: firstIssue, issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const profileId = user.profile.id;
    const normalizedEmail = data.email.trim().toLowerCase();

    // Check email collision if user switched email to another existing user's email
    if (normalizedEmail !== user.email.toLowerCase()) {
      const collision = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (collision && collision.id !== user.id) {
        return NextResponse.json(
          { error: "Another workspace already uses this email address." },
          { status: 409 }
        );
      }
    }

    // Deduplicate skills case-insensitively
    const uniqueSkills = Array.from(
      new Map(data.skills.map((s) => [s.name.trim().toLowerCase(), s])).values()
    );

    const nextResumeFileName =
      data.resumeFileName !== undefined ? data.resumeFileName : user.profile.resumeFileName;
    const nextResumeText =
      data.resumeFileName === null
        ? null
        : data.resumeText !== undefined
        ? data.resumeText
        : user.profile.resumeText;

    const ops = [
      prisma.user.update({
        where: { id: user.id },
        data: { name: data.fullName.trim(), email: normalizedEmail },
      }),
      prisma.userProfile.update({
        where: { id: profileId },
        data: {
          fullName: data.fullName.trim(),
          email: normalizedEmail,
          phone: data.phone ? data.phone.trim() : null,
          location: data.location.trim(),
          headline: data.headline?.trim() || null,
          bio: data.bio?.trim() || null,
          githubUrl: data.githubUrl?.trim() || null,
          linkedinUrl: data.linkedinUrl?.trim() || null,
          portfolioUrl: data.portfolioUrl?.trim() || null,
          preferredDomains: JSON.stringify(data.preferredDomains),
          preferredRoles: JSON.stringify(data.preferredRoles),
          preferredLocations: JSON.stringify(data.preferredLocations),
          preferredStages: JSON.stringify(data.preferredStages),
          careerInterests: JSON.stringify(data.careerInterests),
          achievements: JSON.stringify(data.achievements),
          certifications: JSON.stringify(data.certifications),
          resumeFileName: nextResumeFileName,
          resumeText: nextResumeText,
          onboardingComplete: data.onboardingComplete ?? true,
        },
      }),
      prisma.education.deleteMany({ where: { profileId } }),
      ...(data.educations.length > 0
        ? [
            prisma.education.createMany({
              data: data.educations.map((e) => ({
                profileId,
                institution: e.institution.trim(),
                degree: e.degree.trim(),
                fieldOfStudy: e.fieldOfStudy?.trim() || null,
                graduationYear: e.graduationYear ?? null,
                cgpa: e.cgpa?.trim() || null,
              })),
            }),
          ]
        : []),
      prisma.experience.deleteMany({ where: { profileId } }),
      ...(data.experiences.length > 0
        ? [
            prisma.experience.createMany({
              data: data.experiences.map((ex) => ({
                profileId,
                company: ex.company.trim(),
                role: ex.role.trim(),
                duration: ex.duration?.trim() || null,
                description: ex.description?.trim() || null,
                isInternship: ex.isInternship,
              })),
            }),
          ]
        : []),
      prisma.project.deleteMany({ where: { profileId } }),
      ...(data.projects.length > 0
        ? [
            prisma.project.createMany({
              data: data.projects.map((proj) => ({
                profileId,
                name: proj.name.trim(),
                description: proj.description?.trim() || null,
                techStack: JSON.stringify(proj.techStack),
                url: proj.url?.trim() || null,
              })),
            }),
          ]
        : []),
      prisma.skill.deleteMany({ where: { profileId } }),
      ...(uniqueSkills.length > 0
        ? [
            prisma.skill.createMany({
              data: uniqueSkills.map((s) => ({
                profileId,
                name: s.name.trim(),
                category: s.category,
              })),
            }),
          ]
        : []),
      ...(data.clearDrafts
        ? [prisma.emailDraft.deleteMany({ where: { userId: user.id } })]
        : []),
    ];

    await prisma.$transaction(ops);

    const recomputedCount = await recomputeUserMatches(user.id);

    const completion = computeProfileCompletion({
      fullName: data.fullName.trim(),
      email: normalizedEmail,
      location: data.location.trim(),
      bio: data.bio?.trim() || null,
      githubUrl: data.githubUrl?.trim() || null,
      linkedinUrl: data.linkedinUrl?.trim() || null,
      careerInterests: JSON.stringify(data.careerInterests),
      preferredRoles: JSON.stringify(data.preferredRoles),
      educations: data.educations,
      experiences: data.experiences,
      projects: data.projects,
      skills: uniqueSkills,
    });

    return NextResponse.json({
      success: true,
      recomputedMatches: recomputedCount,
      completion,
    });
  } catch (error) {
    console.error("PUT /api/profile error:", error);
    return NextResponse.json({ error: "Failed to save profile" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const user = await getActiveUser();
    if (!user || !user.profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }
    const profileId = user.profile.id;

    await prisma.$transaction([
      prisma.education.deleteMany({ where: { profileId } }),
      prisma.experience.deleteMany({ where: { profileId } }),
      prisma.project.deleteMany({ where: { profileId } }),
      prisma.skill.deleteMany({ where: { profileId } }),
      prisma.emailDraft.deleteMany({ where: { userId: user.id } }),
      prisma.userProfile.update({
        where: { id: profileId },
        data: {
          phone: null,
          location: "",
          headline: null,
          bio: null,
          githubUrl: null,
          linkedinUrl: null,
          portfolioUrl: null,
          preferredDomains: "[]",
          preferredRoles: "[]",
          preferredLocations: "[]",
          preferredStages: "[]",
          careerInterests: "[]",
          achievements: "[]",
          certifications: "[]",
          resumeFileName: null,
          resumeText: null,
          onboardingComplete: false,
        },
      }),
    ]);

    await recomputeUserMatches(user.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/profile error:", error);
    return NextResponse.json({ error: "Failed to clear profile" }, { status: 500 });
  }
}
