import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getActiveUser } from "@/lib/default-user";
import { recomputeUserMatches } from "@/lib/recompute-matches";

const StartupPatchSchema = z.object({
  name: z.string().min(2).max(140).optional(),
  description: z.string().min(10).max(3000).optional(),
  industry: z.string().min(2).max(80).optional(),
  website: z.string().optional().nullable(),
  headquarters: z.string().min(2).max(120).optional(),
  foundedYear: z.number().int().min(1990).max(2030).optional().nullable(),
  stage: z.string().max(80).optional().nullable(),
  careersPage: z.string().max(300).optional().nullable(),
  sourceUrl: z.string().url().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const existing = await prisma.startup.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Startup not found" }, { status: 404 });
    }

    const json = await req.json();
    const parsed = StartupPatchSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
    }

    const d = parsed.data;
    const updated = await prisma.startup.update({
      where: { id },
      data: {
        name: d.name ?? existing.name,
        description: d.description ?? existing.description,
        industry: d.industry ?? existing.industry,
        website: d.website !== undefined ? d.website : existing.website,
        headquarters: d.headquarters ?? existing.headquarters,
        foundedYear: d.foundedYear !== undefined ? d.foundedYear : existing.foundedYear,
        stage: d.stage !== undefined ? d.stage : existing.stage,
        careersPage: d.careersPage !== undefined ? d.careersPage : existing.careersPage,
        sourceUrl: d.sourceUrl ?? existing.sourceUrl,
      },
    });

    const user = await getActiveUser();
    if (user) {
      await recomputeUserMatches(user.id);
    }

    return NextResponse.json({ startup: updated });
  } catch (error) {
    console.error("PATCH /api/startups/[id] error:", error);
    return NextResponse.json({ error: "Failed to update startup" }, { status: 500 });
  }
}
