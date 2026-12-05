import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getActiveUser, safeJsonParse } from "@/lib/default-user";

const DraftPatchSchema = z.object({
  subject: z.string().min(2).max(240).optional(),
  body: z.string().min(10).max(5000).optional(),
  reviewed: z.boolean().optional(),
  status: z.enum(["Draft", "Reviewed", "Test Sent", "Ready to Send"]).optional(),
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

    const existing = await prisma.emailDraft.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Draft not found" }, { status: 404 });
    }

    const json = await req.json();
    const parsed = DraftPatchSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid draft update" }, { status: 400 });
    }

    const nextReviewed = parsed.data.reviewed ?? existing.reviewed;
    const nextStatus =
      parsed.data.status ??
      (parsed.data.reviewed === true && existing.status === "Draft" ? "Reviewed" : existing.status);

    const updated = await prisma.emailDraft.update({
      where: { id },
      data: {
        subject: parsed.data.subject ?? existing.subject,
        body: parsed.data.body ?? existing.body,
        reviewed: nextReviewed,
        status: nextStatus,
      },
    });

    await prisma.outreach.updateMany({
      where: { userId: user.id, founderId: existing.founderId },
      data: {
        subject: updated.subject,
        status: ["Draft", "Reviewed", "Test Sent", "Ready to Send"].includes(nextStatus)
          ? nextStatus
          : undefined,
        lastActionAt: new Date(),
      },
    });

    return NextResponse.json({
      draft: {
        ...updated,
        factsUsed: safeJsonParse<string[]>(updated.factsUsed, []),
      },
    });
  } catch (error) {
    console.error("PATCH /api/emails/drafts/[id] error:", error);
    return NextResponse.json({ error: "Failed to update draft" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getActiveUser();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const existing = await prisma.emailDraft.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Draft not found" }, { status: 404 });
    }

    await prisma.emailDraft.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/emails/drafts/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete draft" }, { status: 500 });
  }
}
