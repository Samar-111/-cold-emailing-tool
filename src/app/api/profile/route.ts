import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { computeProfileCompletion, getActiveUser, safeJsonParse } from "@/lib/default-user";
import { recomputeUserMatches } from "@/lib/recompute-matches";

const ProfileUpdateSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  location: z.string().min(1).max(120),
  headline: z.string().max(200).optional().nullable(),
  bio: z.string().max(2000).optional().nullable(),
  githubUrl: z.string().max(300).optional().nullable(),
  linkedinUrl: z.string().max(300).optional().nullable(),
  portfolioUrl: z.string().max(300).optional().nullable(),
  preferredDomains: z.array(z.string()).default([]),
  preferredRoles: z.array(z.string()).default([]),
  preferredLocations: z.array(z.string()).default([]),
  preferredStages: z.array(z.string()).default([]),
  careerInterests: z.array(z.string()).default([]),
  achievements: z.array(z.string()).default([]),
  resumeFileName: z.string().optional().nullable(),
  resumeText: z.string().optional().nullable(),
  onboardingComplete: z.boolean().optional(),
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
    return NextResponse.json({
      id: p.id,
      userId: user.id,
      fullName: p.fullName,
      email: p.email,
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
    });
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
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const profileId = user.profile.id;

    // Deduplicate skills case-insensitively
    const uniqueSkills = Array.from(
      new Map(data.skills.map((s) => [s.name.trim().toLowerCase(), s])).values()
    );

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: { name: data.fullName, email: data.email },
      });

      await tx.userProfile.update({
        where: { id: profileId },
        data: {
          fullName: data.fullName,
          email: data.email,
          location: data.location,
          headline: data.headline ?? null,
          bio: data.bio ?? null,
          githubUrl: data.githubUrl ?? null,
          linkedinUrl: data.linkedinUrl ?? null,
          portfolioUrl: data.portfolioUrl ?? null,
          preferredDomains: JSON.stringify(data.preferredDomains),
          preferredRoles: JSON.stringify(data.preferredRoles),
          preferredLocations: JSON.stringify(data.preferredLocations),
          preferredStages: JSON.stringify(data.preferredStages),
          careerInterests: JSON.stringify(data.careerInterests),
          achievements: JSON.stringify(data.achievements),
          resumeFileName: data.resumeFileName ?? user.profile!.resumeFileName,
          resumeText: data.resumeText ?? user.profile!.resumeText,
          onboardingComplete: data.onboardingComplete ?? true,
        },
      });

      await tx.education.deleteMany({ where: { profileId } });
      if (data.educations.length > 0) {
        await tx.education.createMany({
          data: data.educations.map((e) => ({
            profileId,
            institution: e.institution,
            degree: e.degree,
            fieldOfStudy: e.fieldOfStudy ?? null,
            graduationYear: e.graduationYear ?? null,
            cgpa: e.cgpa ?? null,
          })),
        });
      }

      await tx.experience.deleteMany({ where: { profileId } });
      if (data.experiences.length > 0) {
        await tx.experience.createMany({
          data: data.experiences.map((ex) => ({
            profileId,
            company: ex.company,
            role: ex.role,
            duration: ex.duration ?? null,
            description: ex.description ?? null,
            isInternship: ex.isInternship,
          })),
        });
      }

      await tx.project.deleteMany({ where: { profileId } });
      if (data.projects.length > 0) {
        await tx.project.createMany({
          data: data.projects.map((proj) => ({
            profileId,
            name: proj.name,
            description: proj.description ?? null,
            techStack: JSON.stringify(proj.techStack),
            url: proj.url ?? null,
          })),
        });
      }

      await tx.skill.deleteMany({ where: { profileId } });
      if (uniqueSkills.length > 0) {
        await tx.skill.createMany({
          data: uniqueSkills.map((s) => ({
            profileId,
            name: s.name.trim(),
            category: s.category,
          })),
        });
      }
    });

    const recomputedCount = await recomputeUserMatches(user.id);

    const updated = await getActiveUser();
    return NextResponse.json({
      success: true,
      recomputedMatches: recomputedCount,
      completion: computeProfileCompletion(updated?.profile ?? null),
    });
  } catch (error) {
    console.error("PUT /api/profile error:", error);
    return NextResponse.json({ error: "Failed to save profile" }, { status: 500 });
  }
}
