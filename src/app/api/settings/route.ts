import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getActiveUser } from "@/lib/default-user";

export async function GET() {
  try {
    const user = await getActiveUser();
    const smtpConfigured = Boolean(
      process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
    );
    const ollamaConfigured = Boolean(process.env.OLLAMA_BASE_URL);

    let ollamaOnline = false;
    if (ollamaConfigured) {
      try {
        const controller = new AbortController();
        const t = setTimeout(() => controller.abort(), 1500);
        const res = await fetch(`${process.env.OLLAMA_BASE_URL!.replace(/\/$/, "")}/api/tags`, {
          signal: controller.signal,
        });
        clearTimeout(t);
        ollamaOnline = res.ok;
      } catch {
        ollamaOnline = false;
      }
    }

    const [startupCount, founderCount, publicEmailCount, inferredEmailCount, verifiedEmailCount] =
      await Promise.all([
        prisma.startup.count(),
        prisma.founder.count(),
        prisma.founderEmail.count({
          where: { status: "Publicly listed, not independently verified" },
        }),
        prisma.founderEmail.count({ where: { status: "Inferred" } }),
        prisma.founderEmail.count({ where: { status: "Verified" } }),
      ]);

    return NextResponse.json({
      profileEmail: user?.profile?.email ?? null,
      smtpConfigured,
      ollamaConfigured,
      ollamaOnline,
      ollamaModel: process.env.OLLAMA_MODEL || "llama3.2",
      databaseStats: {
        startupCount,
        founderCount,
        publicEmailCount,
        inferredEmailCount,
        verifiedEmailCount,
      },
    });
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
  }
}
