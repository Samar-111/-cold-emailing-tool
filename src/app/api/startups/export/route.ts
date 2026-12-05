import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

function csvCell(val: string | number | boolean | null | undefined): string {
  const s = val === null || val === undefined ? "" : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET() {
  try {
    const startups = await prisma.startup.findMany({
      orderBy: { name: "asc" },
      include: {
        founders: {
          include: { emails: true },
        },
      },
    });

    const header = [
      "startup_name",
      "industry",
      "website",
      "headquarters",
      "founded_year",
      "stage",
      "careers_page",
      "startup_source_url",
      "description",
      "founder_name",
      "designation",
      "background",
      "linkedin_url",
      "email",
      "email_status",
      "mx_valid",
      "founder_source_url",
    ];

    const lines = [header.join(",")];
    for (const s of startups) {
      for (const f of s.founders) {
        const em = f.emails[0];
        lines.push(
          [
            csvCell(s.name),
            csvCell(s.industry),
            csvCell(s.website),
            csvCell(s.headquarters),
            csvCell(s.foundedYear),
            csvCell(s.stage),
            csvCell(s.careersPage),
            csvCell(s.sourceUrl),
            csvCell(s.description),
            csvCell(f.name),
            csvCell(f.designation),
            csvCell(f.background),
            csvCell(f.linkedinUrl),
            csvCell(em?.email),
            csvCell(em?.status ?? "Unknown"),
            csvCell(em?.mxValid ?? false),
            csvCell(f.sourceUrl),
          ].join(",")
        );
      }
    }

    return new NextResponse(lines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="indian_startups_export.csv"',
      },
    });
  } catch (error) {
    console.error("GET /api/startups/export error:", error);
    return NextResponse.json({ error: "Failed to export CSV" }, { status: 500 });
  }
}
