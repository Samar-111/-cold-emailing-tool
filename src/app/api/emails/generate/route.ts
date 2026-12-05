import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getActiveUser, safeJsonParse } from "@/lib/default-user";
import { generatePersonalizedColdEmail } from "@/lib/email-generator";
import type { OverlapFacts } from "@/lib/types";

const GenerateSchema = z.object({
  founderId: z.string().min(1),
  tone: z
    .enum(["concise", "technical", "curious", "professional", "friendly", "direct"])
    .default("professional"),
  createDraft: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getActiveUser();
    if (!user || !user.profile) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = GenerateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid generation request" }, { status: 400 });
    }

    const { founderId, tone, createDraft } = parsed.data;
    const founder = await prisma.founder.findUnique({
      where: { id: founderId },
      include: {
        startup: true,
        matches: { where: { userId: user.id } },
      },
    });

    if (!founder) {
      return NextResponse.json({ error: "Founder not found" }, { status: 404 });
    }

    const match = founder.matches[0];
    const defaultFacts: OverlapFacts = {
      matchedSkills: user.profile.skills.slice(0, 3).map((s) => s.name),
      matchedDomains: [founder.startup.industry],
      matchedProjects: user.profile.projects.slice(0, 1).map((p) => p.name),
      matchedExperiences: [],
      locationMatch: founder.startup.headquarters,
      founderHighlight: null,
      semanticSimilarity: 0,
    };

    const facts = match
      ? safeJsonParse<OverlapFacts>(match.overlapFacts, defaultFacts)
      : defaultFacts;

    const edu = user.profile.educations[0];
    const generated = await generatePersonalizedColdEmail(
      {
        fullName: user.profile.fullName,
        institution: edu?.institution,
        degree: edu?.degree,
        graduationYear: edu?.graduationYear,
        skills: user.profile.skills.map((s) => s.name),
        projects: user.profile.projects.map((p) => ({
          name: p.name,
          description: p.description,
        })),
        experiences: user.profile.experiences.map((e) => ({
          role: e.role,
          company: e.company,
        })),
        preferredRoles: safeJsonParse<string[]>(user.profile.preferredRoles, []),
        careerInterests: safeJsonParse<string[]>(user.profile.careerInterests, []),
      },
      {
        founderName: founder.name,
        designation: founder.designation,
        background: founder.background,
        companyName: founder.startup.name,
        companyOneLiner: founder.startup.oneLiner,
        companyDescription: founder.startup.description,
        industry: founder.startup.industry,
        headquarters: founder.startup.headquarters,
      },
      facts,
      tone
    );

    let draft = null;
    if (createDraft) {
      const existingDraft = await prisma.emailDraft.findFirst({
        where: { userId: user.id, founderId },
        orderBy: { updatedAt: "desc" },
      });

      if (existingDraft) {
        draft = await prisma.emailDraft.update({
          where: { id: existingDraft.id },
          data: {
            subject: generated.subject,
            body: generated.body,
            highlightedLine: generated.highlightedLine,
            factsUsed: JSON.stringify(generated.factsUsed),
            generationEngine: generated.generationEngine,
            tone,
            reviewed: false,
            status: "Draft",
          },
        });
      } else {
        draft = await prisma.emailDraft.create({
          data: {
            userId: user.id,
            founderId,
            subject: generated.subject,
            body: generated.body,
            highlightedLine: generated.highlightedLine,
            factsUsed: JSON.stringify(generated.factsUsed),
            generationEngine: generated.generationEngine,
            tone,
            status: "Draft",
          },
        });
      }

      await prisma.outreach.upsert({
        where: { userId_founderId: { userId: user.id, founderId } },
        update: {
          draftId: draft.id,
          subject: generated.subject,
          lastActionAt: new Date(),
        },
        create: {
          userId: user.id,
          founderId,
          draftId: draft.id,
          subject: generated.subject,
          status: "Draft",
        },
      });
    }

    return NextResponse.json({
      generated,
      draft: draft
        ? {
            ...draft,
            factsUsed: generated.factsUsed,
          }
        : null,
    });
  } catch (error) {
    console.error("POST /api/emails/generate error:", error);
    return NextResponse.json({ error: "Failed to generate email" }, { status: 500 });
  }
}
