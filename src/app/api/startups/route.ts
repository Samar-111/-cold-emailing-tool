import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getActiveUser, safeJsonParse } from "@/lib/default-user";
import { recomputeUserMatches } from "@/lib/recompute-matches";

const StartupCreateSchema = z.object({
  name: z.string().min(2).max(140),
  description: z.string().min(10).max(3000),
  industry: z.string().min(2).max(80),
  website: z.string().url().optional().nullable().or(z.literal("")),
  headquarters: z.string().min(2).max(120),
  foundedYear: z.number().int().min(1990).max(2030).optional().nullable(),
  stage: z.string().max(80).optional().nullable(),
  careersPage: z.string().max(300).optional().nullable(),
  sourceUrl: z.string().url(),
  founderName: z.string().min(2).max(120),
  founderDesignation: z.string().min(2).max(100),
  founderBackground: z.string().min(2).max(2000),
  founderLinkedin: z.string().max(300).optional().nullable(),
  founderEmail: z.string().email().optional().nullable().or(z.literal("")),
  emailStatus: z
    .enum([
      "Verified",
      "Publicly listed, not independently verified",
      "Inferred",
      "Invalid",
      "Unknown",
    ])
    .default("Unknown"),
});

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const industry = (searchParams.get("industry") || "All").trim();
    const verification = (searchParams.get("verification") || "All").trim();

    const startups = await prisma.startup.findMany({
      orderBy: { name: "asc" },
      include: {
        founders: {
          include: {
            emails: true,
            sources: true,
          },
        },
      },
    });

    const filtered = startups.filter((s) => {
      if (industry !== "All" && s.industry !== industry) return false;
      if (verification !== "All") {
        const hasStatus = s.founders.some((f) =>
          f.emails.some((e) =>
            verification === "Publicly listed"
              ? e.status.startsWith("Publicly listed")
              : e.status === verification
          )
        );
        if (!hasStatus) return false;
      }
      if (search) {
        const founderNames = s.founders.map((f) => f.name).join(" ");
        const hay = `${s.name} ${s.description} ${s.industry} ${s.headquarters} ${founderNames}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const industries = Array.from(new Set(startups.map((s) => s.industry))).sort();

    return NextResponse.json({
      items: filtered.map((s) => ({
        id: s.id,
        name: s.name,
        slug: s.slug,
        oneLiner: s.oneLiner,
        description: s.description,
        industry: s.industry,
        tags: safeJsonParse<string[]>(s.tags, []),
        website: s.website,
        headquarters: s.headquarters,
        foundedYear: s.foundedYear,
        stage: s.stage,
        careersPage: s.careersPage,
        sourceUrl: s.sourceUrl,
        mxValid: s.mxValid,
        completeness: s.completeness,
        founders: s.founders.map((f) => ({
          id: f.id,
          name: f.name,
          designation: f.designation,
          background: f.background,
          linkedinUrl: f.linkedinUrl,
          sourceUrl: f.sourceUrl,
          email: f.emails[0]?.email ?? null,
          emailStatus: f.emails[0]?.status ?? "Unknown",
        })),
      })),
      total: filtered.length,
      industries,
    });
  } catch (error) {
    console.error("GET /api/startups error:", error);
    return NextResponse.json({ error: "Failed to load startups" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = StartupCreateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const slug = slugify(d.name);

    const existing = await prisma.startup.findFirst({
      where: {
        OR: [{ slug }, { name: d.name.trim() }],
      },
    });
    if (existing) {
      return NextResponse.json(
        { error: `Startup "${d.name}" already exists in the database (duplicate prevented).` },
        { status: 409 }
      );
    }

    const website = d.website || null;
    const domain = website ? new URL(website).hostname.replace(/^www\./, "") : null;
    const checks = [
      true,
      true,
      true,
      Boolean(website),
      true,
      Boolean(d.foundedYear),
      Boolean(d.stage),
      Boolean(d.careersPage),
      Boolean(d.founderLinkedin),
      Boolean(d.founderEmail),
    ];
    const completeness = Math.round((checks.filter(Boolean).length / checks.length) * 100);

    const created = await prisma.startup.create({
      data: {
        name: d.name.trim(),
        slug,
        oneLiner: d.description.slice(0, 140),
        description: d.description.trim(),
        industry: d.industry.trim(),
        website,
        domain,
        headquarters: d.headquarters.trim(),
        foundedYear: d.foundedYear ?? null,
        stage: d.stage || "Not publicly available",
        careersPage: d.careersPage || null,
        sourceUrl: d.sourceUrl,
        completeness,
        founders: {
          create: {
            name: d.founderName.trim(),
            designation: d.founderDesignation.trim(),
            background: d.founderBackground.trim(),
            linkedinUrl: d.founderLinkedin || null,
            sourceUrl: d.sourceUrl,
            sources: {
              create: [{ sourceName: "Manual Verified Entry", sourceUrl: d.sourceUrl }],
            },
            emails: {
              create: [
                {
                  email: d.founderEmail || null,
                  status: d.founderEmail ? d.emailStatus : "Unknown",
                  method: d.founderEmail ? "Manually entered with source" : "Not publicly available",
                  syntaxValid: Boolean(d.founderEmail),
                  sourceUrl: d.sourceUrl,
                },
              ],
            },
          },
        },
      },
      include: { founders: true },
    });

    const user = await getActiveUser();
    if (user) {
      await recomputeUserMatches(user.id);
    }

    return NextResponse.json({ startup: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/startups error:", error);
    return NextResponse.json({ error: "Failed to add startup" }, { status: 500 });
  }
}
