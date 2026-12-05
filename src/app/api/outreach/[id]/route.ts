import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getActiveUser } from "@/lib/default-user";
import { OUTREACH_STATUSES } from "@/lib/types";

const PatchOutreachSchema = z.object({
  status: z.enum(OUTREACH_STATUSES as [string, ...string[]]).optional(),
  notes: z.string().max(2000).optional().nullable(),
  followUpDate: z.string().optional().nullable(),
  subject: z.string().min(1).max(240).optional(),
  addFollowUpNote: z.string().max(500).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getActiveUser();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const existing = await prisma.outreach.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Outreach record not found" }, { status: 404 });
    }

    const json = await req.json();
    const parsed = PatchOutreachSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid outreach update" }, { status: 400 });
    }

    const data = parsed.data;
    const nextFollowUp =
      data.followUpDate === null
        ? null
        : data.followUpDate
        ? new Date(data.followUpDate)
        : existing.followUpDate;

    const updated = await prisma.outreach.update({
      where: { id },
      data: {
        status: data.status ?? existing.status,
        notes: data.notes !== undefined ? data.notes : existing.notes,
        subject: data.subject ?? existing.subject,
        followUpDate: nextFollowUp,
        lastActionAt: new Date(),
      },
      include: { followUps: true },
    });

    if (data.followUpDate && data.addFollowUpNote) {
      await prisma.followUp.create({
        data: {
          outreachId: id,
          scheduledFor: new Date(data.followUpDate),
          message: data.addFollowUpNote,
        },
      });
    }

    return NextResponse.json({ outreach: updated });
  } catch (error) {
    console.error("PATCH /api/outreach/[id] error:", error);
    return NextResponse.json({ error: "Failed to update outreach" }, { status: 500 });
  }
}
