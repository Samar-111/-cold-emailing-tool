import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getActiveUser } from "@/lib/default-user";
import { OUTREACH_STATUSES } from "@/lib/types";

const CreateOutreachSchema = z.object({
  founderId: z.string().min(1),
  subject: z.string().min(1).max(240),
  status: z.enum(OUTREACH_STATUSES as [string, ...string[]]).default("Draft"),
  notes: z.string().max(2000).optional().nullable(),
  followUpDate: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  try {
    const user = await getActiveUser();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status") || "All";
    const search = (searchParams.get("search") || "").trim().toLowerCase();

    const rows = await prisma.outreach.findMany({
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
        draft: true,
        followUps: { orderBy: { scheduledFor: "asc" } },
      },
    });

    const filtered = rows.filter((r) => {
      if (statusFilter !== "All" && r.status !== statusFilter) return false;
      if (search) {
        const hay = `${r.founder.name} ${r.founder.startup.name} ${r.subject} ${r.notes ?? ""}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const stats = OUTREACH_STATUSES.map((st) => ({
      status: st,
      count: rows.filter((r) => r.status === st).length,
    }));

    return NextResponse.json({
      items: filtered.map((r) => ({
        id: r.id,
        founderId: r.founderId,
        draftId: r.draftId,
        founderName: r.founder.name,
        designation: r.founder.designation,
        companyName: r.founder.startup.name,
        industry: r.founder.startup.industry,
        email: r.founder.emails[0]?.email ?? null,
        emailStatus: r.founder.emails[0]?.status ?? "Unknown",
        matchScore: r.founder.matches[0]?.totalScore ?? 0,
        subject: r.subject,
        status: r.status,
        notes: r.notes,
        followUpDate: r.followUpDate,
        followUps: r.followUps,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
      stats,
      total: rows.length,
    });
  } catch (error) {
    console.error("GET /api/outreach error:", error);
    return NextResponse.json({ error: "Failed to load outreach tracker" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getActiveUser();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const json = await req.json();
    const parsed = CreateOutreachSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid outreach payload" }, { status: 400 });
    }

    const { founderId, subject, status, notes, followUpDate } = parsed.data;
    const record = await prisma.outreach.upsert({
      where: { userId_founderId: { userId: user.id, founderId } },
      update: {
        subject,
        status,
        notes: notes ?? undefined,
        followUpDate: followUpDate ? new Date(followUpDate) : undefined,
        lastActionAt: new Date(),
      },
      create: {
        userId: user.id,
        founderId,
        subject,
        status,
        notes: notes ?? null,
        followUpDate: followUpDate ? new Date(followUpDate) : null,
      },
    });

    return NextResponse.json({ outreach: record });
  } catch (error) {
    console.error("POST /api/outreach error:", error);
    return NextResponse.json({ error: "Failed to create outreach record" }, { status: 500 });
  }
}
