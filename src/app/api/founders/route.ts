import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getActiveUser, safeJsonParse } from "@/lib/default-user";

export async function GET(req: NextRequest) {
  try {
    const user = await getActiveUser();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const industry = (searchParams.get("industry") || "All").trim();
    const location = (searchParams.get("location") || "All").trim();
    const minScore = Number(searchParams.get("minScore") || "0");
    const roleFilter = (searchParams.get("roleRelevance") || "All").trim();
    const emailStatus = (searchParams.get("emailStatus") || "All").trim();
    const savedOnly = searchParams.get("savedOnly") === "true";
    const includeDismissed = searchParams.get("includeDismissed") === "true";
    const sortBy = searchParams.get("sortBy") || "relevance";
    const page = Math.max(1, Number(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || "12")));

    const [rawMatches, founders, startups, founderEmails, savedRows, draftRows, outreachRows] =
      await Promise.all([
        prisma.match.findMany({
          where: {
            userId: user.id,
            ...(includeDismissed ? {} : { dismissed: false }),
            totalScore: { gte: Number.isFinite(minScore) ? minScore : 0 },
          },
        }),
        prisma.founder.findMany(),
        prisma.startup.findMany(),
        prisma.founderEmail.findMany({
          orderBy: { checkedAt: "desc" },
          select: { founderId: true, email: true, status: true, mxValid: true },
        }),
        prisma.savedFounder.findMany({
          where: { userId: user.id },
          select: { founderId: true, note: true },
        }),
        prisma.emailDraft.findMany({
          where: { userId: user.id },
          orderBy: { updatedAt: "desc" },
          select: { id: true, founderId: true },
        }),
        prisma.outreach.findMany({
          where: { userId: user.id },
          select: { founderId: true, status: true },
        }),
      ]);

    const startupMap = new Map(startups.map((s) => [s.id, s]));
    const emailMap = new Map<string, (typeof founderEmails)[number]>();
    for (const fe of founderEmails) {
      if (!emailMap.has(fe.founderId)) emailMap.set(fe.founderId, fe);
    }
    const founderMap = new Map(
      founders.map((f) => [
        f.id,
        {
          ...f,
          startup: startupMap.get(f.startupId)!,
          emails: emailMap.has(f.id) ? [emailMap.get(f.id)!] : [],
        },
      ])
    );

    const matches = rawMatches
      .map((m) => {
        const founder = founderMap.get(m.founderId);
        if (!founder || !founder.startup) return null;
        return { ...m, founder };
      })
      .filter((m): m is NonNullable<typeof m> => m !== null);

    const allStartups = startups;

    const savedMap = new Map(savedRows.map((s) => [s.founderId, s.note]));
    const draftMap = new Map<string, string>();
    for (const d of draftRows) {
      if (!draftMap.has(d.founderId)) draftMap.set(d.founderId, d.id);
    }
    const outreachMap = new Map(outreachRows.map((o) => [o.founderId, o.status]));

    const filtered = matches.filter((m) => {
      const f = m.founder;
      const s = f.startup;
      const primaryEmail = f.emails[0];

      if (industry !== "All" && s.industry !== industry) return false;
      if (location !== "All" && !s.headquarters.toLowerCase().includes(location.toLowerCase())) {
        return false;
      }
      if (savedOnly && !savedMap.has(f.id)) return false;
      if (emailStatus !== "All") {
        const st = primaryEmail?.status ?? "Unknown";
        if (emailStatus === "Publicly listed" && !st.startsWith("Publicly listed")) return false;
        if (emailStatus === "Inferred" && st !== "Inferred") return false;
        if (emailStatus === "Unknown" && st !== "Unknown") return false;
      }
      if (roleFilter === "High" && m.roleScore < 12) return false;
      if (roleFilter === "Hiring" && !s.careersPage) return false;

      if (search) {
        const hay = `${f.name} ${f.designation} ${f.background} ${s.name} ${s.description} ${s.industry} ${s.headquarters} ${m.primaryConnection}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sortBy === "recent") {
        return new Date(b.founder.createdAt).getTime() - new Date(a.founder.createdAt).getTime();
      }
      if (sortBy === "stage") {
        return (a.founder.startup.stage || "ZZZ").localeCompare(b.founder.startup.stage || "ZZZ") || b.totalScore - a.totalScore;
      }
      if (sortBy === "industry") {
        return a.founder.startup.industry.localeCompare(b.founder.startup.industry) || b.totalScore - a.totalScore;
      }
      if (sortBy === "location") {
        return a.founder.startup.headquarters.localeCompare(b.founder.startup.headquarters) || b.totalScore - a.totalScore;
      }
      if (sortBy === "company") {
        return a.founder.startup.name.localeCompare(b.founder.startup.name);
      }
      return b.totalScore - a.totalScore;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const paged = filtered.slice((safePage - 1) * limit, safePage * limit);

    const industries = Array.from(new Set(allStartups.map((s) => s.industry))).sort();
    const locations = Array.from(
      new Set(allStartups.map((s) => s.headquarters.split(",")[0].trim()))
    ).sort();

    return NextResponse.json(
      {
        items: paged.map((m) => ({
          id: m.founder.id,
          name: m.founder.name,
          designation: m.founder.designation,
          background: m.founder.background,
          linkedinUrl: m.founder.linkedinUrl,
          sourceUrl: m.founder.sourceUrl,
          startup: {
            id: m.founder.startup.id,
            name: m.founder.startup.name,
            oneLiner: m.founder.startup.oneLiner,
            description: m.founder.startup.description,
            industry: m.founder.startup.industry,
            tags: safeJsonParse<string[]>(m.founder.startup.tags, []),
            website: m.founder.startup.website,
            headquarters: m.founder.startup.headquarters,
            stage: m.founder.startup.stage,
            foundedYear: m.founder.startup.foundedYear,
            careersPage: m.founder.startup.careersPage,
          },
          email: m.founder.emails[0]
            ? {
                address: m.founder.emails[0].email,
                status: m.founder.emails[0].status,
                mxValid: m.founder.emails[0].mxValid,
              }
            : null,
          match: {
            totalScore: m.totalScore,
            skillScore: m.skillScore,
            domainScore: m.domainScore,
            experienceScore: m.experienceScore,
            roleScore: m.roleScore,
            locationStageScore: m.locationStageScore,
            primaryConnection: m.primaryConnection,
            reasons: safeJsonParse<string[]>(m.reasons, []),
            overlapFacts: safeJsonParse(m.overlapFacts, {}),
            dismissed: m.dismissed,
          },
          saved: savedMap.has(m.founder.id),
          savedNote: savedMap.get(m.founder.id) ?? null,
          draftId: draftMap.get(m.founder.id) ?? null,
          outreachStatus: outreachMap.get(m.founder.id) ?? null,
        })),
        pagination: {
          page: safePage,
          limit,
          total,
          totalPages,
        },
        facets: {
          industries,
          locations,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/founders error:", error);
    return NextResponse.json({ error: "Failed to load founders" }, { status: 500 });
  }
}
