import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getActiveUser } from "@/lib/default-user";

const ActionSchema = z.object({
  action: z.enum(["save", "unsave", "dismiss", "restore"]),
  note: z.string().max(500).optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: founderId } = await context.params;
    const user = await getActiveUser();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = ActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid action payload" }, { status: 400 });
    }

    const founder = await prisma.founder.findUnique({ where: { id: founderId } });
    if (!founder) {
      return NextResponse.json({ error: "Founder not found" }, { status: 404 });
    }

    const { action, note } = parsed.data;

    if (action === "save") {
      await prisma.savedFounder.upsert({
        where: { userId_founderId: { userId: user.id, founderId } },
        update: { note: note ?? undefined },
        create: { userId: user.id, founderId, note: note ?? null },
      });
      return NextResponse.json({ saved: true });
    }

    if (action === "unsave") {
      await prisma.savedFounder.deleteMany({
        where: { userId: user.id, founderId },
      });
      return NextResponse.json({ saved: false });
    }

    if (action === "dismiss" || action === "restore") {
      await prisma.match.updateMany({
        where: { userId: user.id, founderId },
        data: { dismissed: action === "dismiss" },
      });
      return NextResponse.json({ dismissed: action === "dismiss" });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/founders/[id]/save error:", error);
    return NextResponse.json({ error: "Failed to update founder state" }, { status: 500 });
  }
}
