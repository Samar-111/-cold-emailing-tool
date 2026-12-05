import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getActiveUser, safeJsonParse } from "@/lib/default-user";

export async function GET() {
  try {
    const user = await getActiveUser();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const drafts = await prisma.emailDraft.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      include: {
        founder: {
          include: {
            startup: true,
            emails: true,
            matches: { where: { userId: user.id } },
          },
        },
      },
    });

    return NextResponse.json({
      drafts: drafts.map((d) => ({
        id: d.id,
        founderId: d.founderId,
        subject: d.subject,
        body: d.body,
        highlightedLine: d.highlightedLine,
        factsUsed: safeJsonParse<string[]>(d.factsUsed, []),
        generationEngine: d.generationEngine,
        tone: d.tone,
        reviewed: d.reviewed,
        status: d.status,
        createdAt: d.createdAt,
        updatedAt: d.updatedAt,
        founder: {
          id: d.founder.id,
          name: d.founder.name,
          designation: d.founder.designation,
          background: d.founder.background,
          linkedinUrl: d.founder.linkedinUrl,
          companyName: d.founder.startup.name,
          industry: d.founder.startup.industry,
          headquarters: d.founder.startup.headquarters,
          website: d.founder.startup.website,
          email: d.founder.emails[0]?.email ?? null,
          emailStatus: d.founder.emails[0]?.status ?? "Unknown",
          matchScore: d.founder.matches[0]?.totalScore ?? 0,
          primaryConnection: d.founder.matches[0]?.primaryConnection ?? "",
        },
      })),
    });
  } catch (error) {
    console.error("GET /api/emails/drafts error:", error);
    return NextResponse.json({ error: "Failed to load drafts" }, { status: 500 });
  }
}
