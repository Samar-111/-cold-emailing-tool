import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getActiveUser, safeJsonParse } from "@/lib/default-user";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getActiveUser();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const founder = await prisma.founder.findUnique({
      where: { id },
      include: {
        startup: {
          include: {
            founders: {
              select: { id: true, name: true, designation: true },
            },
          },
        },
        sources: true,
        emails: true,
        matches: { where: { userId: user.id } },
        savedBy: { where: { userId: user.id } },
        drafts: { where: { userId: user.id }, orderBy: { updatedAt: "desc" } },
        outreaches: { where: { userId: user.id }, include: { followUps: true } },
      },
    });

    if (!founder) {
      return NextResponse.json({ error: "Founder not found" }, { status: 404 });
    }

    const match = founder.matches[0];

    return NextResponse.json({
      id: founder.id,
      name: founder.name,
      designation: founder.designation,
      background: founder.background,
      education: founder.education,
      linkedinUrl: founder.linkedinUrl,
      twitterUrl: founder.twitterUrl,
      sourceUrl: founder.sourceUrl,
      startup: {
        ...founder.startup,
        tags: safeJsonParse<string[]>(founder.startup.tags, []),
      },
      sources: founder.sources,
      emails: founder.emails,
      match: match
        ? {
            totalScore: match.totalScore,
            skillScore: match.skillScore,
            domainScore: match.domainScore,
            experienceScore: match.experienceScore,
            roleScore: match.roleScore,
            locationStageScore: match.locationStageScore,
            semanticScore: match.semanticScore,
            primaryConnection: match.primaryConnection,
            reasons: safeJsonParse<string[]>(match.reasons, []),
            overlapFacts: safeJsonParse(match.overlapFacts, {}),
            dismissed: match.dismissed,
          }
        : null,
      saved: founder.savedBy.length > 0,
      savedNote: founder.savedBy[0]?.note ?? null,
      drafts: founder.drafts.map((d) => ({
        ...d,
        factsUsed: safeJsonParse<string[]>(d.factsUsed, []),
      })),
      outreach: founder.outreaches[0] ?? null,
    });
  } catch (error) {
    console.error("GET /api/founders/[id] error:", error);
    return NextResponse.json({ error: "Failed to load founder profile" }, { status: 500 });
  }
}
