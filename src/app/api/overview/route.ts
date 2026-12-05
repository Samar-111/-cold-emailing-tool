import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { computeProfileCompletion, getActiveUser, safeJsonParse } from "@/lib/default-user";

export async function GET() {
  try {
    const user = await getActiveUser();
    if (!user || !user.profile) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 });
    }

    const [
      totalStartups,
      totalFounders,
      savedCount,
      draftsCount,
      outreaches,
      topMatches,
      recentStartups,
      industryGroups,
      publicEmailsCount,
      verifiedEmailsCount,
      recentlySavedRows,
      recentDrafts,
    ] = await Promise.all([
      prisma.startup.count(),
      prisma.founder.count(),
      prisma.savedFounder.count({ where: { userId: user.id } }),
      prisma.emailDraft.count({ where: { userId: user.id } }),
      prisma.outreach.findMany({
        where: { userId: user.id },
        include: { founder: { include: { startup: true } } },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.match.findMany({
        where: { userId: user.id, dismissed: false },
        orderBy: { totalScore: "desc" },
        take: 6,
        include: {
          founder: {
            include: {
              startup: true,
              emails: true,
              savedBy: { where: { userId: user.id } },
            },
          },
        },
      }),
      prisma.founder.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          startup: true,
          matches: { where: { userId: user.id } },
        },
      }),
      prisma.startup.groupBy({
        by: ["industry"],
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
      }),
      prisma.founderEmail.count({
        where: { status: "Publicly listed, not independently verified" },
      }),
      prisma.founderEmail.count({
        where: { status: "Verified" },
      }),
      prisma.savedFounder.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 4,
        include: {
          founder: {
            include: {
              startup: true,
              matches: { where: { userId: user.id } },
            },
          },
        },
      }),
      prisma.emailDraft.findMany({
        where: { userId: user.id },
        orderBy: { updatedAt: "desc" },
        take: 5,
        include: {
          founder: {
            include: { startup: true },
          },
        },
      }),
    ]);

    const highMatchCount = await prisma.match.count({
      where: { userId: user.id, dismissed: false, totalScore: { gte: 70 } },
    });

    const pipelineStatuses = [
      "Draft",
      "Reviewed",
      "Test Sent",
      "Ready to Send",
      "Contacted",
      "Replied",
      "Follow-up Needed",
      "Not Interested",
    ];
    const pipelineCounts = pipelineStatuses.map((status) => ({
      status,
      count: outreaches.filter((o) => o.status === status).length,
    }));

    const contactedCount = outreaches.filter((o) =>
      ["Contacted", "Replied", "Follow-up Needed"].includes(o.status)
    ).length;

    const upcomingFollowUps = outreaches
      .filter((o) => o.followUpDate && !["Replied", "Not Interested"].includes(o.status))
      .slice(0, 5)
      .map((o) => ({
        id: o.id,
        founderName: o.founder.name,
        companyName: o.founder.startup.name,
        status: o.status,
        followUpDate: o.followUpDate,
      }));

    return NextResponse.json({
      profile: {
        fullName: user.profile.fullName,
        headline: user.profile.headline,
        completion: computeProfileCompletion(user.profile),
        onboardingComplete: user.profile.onboardingComplete,
      },
      metrics: {
        totalStartups,
        totalFounders,
        highMatchCount,
        savedCount,
        draftsCount,
        contactedCount,
        publicEmailsCount,
        verifiedEmailsCount,
      },
      pipelineCounts,
      industryDistribution: industryGroups.map((g) => ({
        industry: g.industry,
        count: g._count.id,
      })),
      recommendedFounders: topMatches.map((m) => ({
        id: m.founder.id,
        name: m.founder.name,
        designation: m.founder.designation,
        companyName: m.founder.startup.name,
        industry: m.founder.startup.industry,
        headquarters: m.founder.startup.headquarters,
        website: m.founder.startup.website,
        linkedinUrl: m.founder.linkedinUrl,
        totalScore: m.totalScore,
        primaryConnection: m.primaryConnection,
        reasons: safeJsonParse<string[]>(m.reasons, []),
        emailStatus: m.founder.emails[0]?.status ?? "Unknown",
        saved: m.founder.savedBy.length > 0,
      })),
      recentlyDiscovered: recentStartups.map((f) => ({
        id: f.id,
        name: f.name,
        designation: f.designation,
        companyName: f.startup.name,
        industry: f.startup.industry,
        headquarters: f.startup.headquarters,
        totalScore: f.matches[0]?.totalScore ?? 0,
      })),
      recentlySaved: recentlySavedRows.map((sv) => ({
        id: sv.founder.id,
        name: sv.founder.name,
        designation: sv.founder.designation,
        companyName: sv.founder.startup.name,
        industry: sv.founder.startup.industry,
        headquarters: sv.founder.startup.headquarters,
        totalScore: sv.founder.matches[0]?.totalScore ?? 0,
        savedAt: sv.createdAt,
      })),
      recentActivity: [
        ...recentDrafts.map((d) => ({
          id: `draft-${d.id}`,
          type: "draft" as const,
          title: `${d.status} email for ${d.founder.name}`,
          subtitle: `${d.founder.startup.name} · ${d.subject}`,
          founderId: d.founderId,
          timestamp: d.updatedAt,
        })),
        ...outreaches.slice(0, 4).map((o) => ({
          id: `outreach-${o.id}`,
          type: "outreach" as const,
          title: `Outreach status: ${o.status}`,
          subtitle: `${o.founder.name} · ${o.founder.startup.name}`,
          founderId: o.founderId,
          timestamp: o.updatedAt,
        })),
      ]
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 6),
      upcomingFollowUps,
    });
  } catch (error) {
    console.error("Overview error:", error);
    return NextResponse.json({ error: "Failed to load overview" }, { status: 500 });
  }
}
