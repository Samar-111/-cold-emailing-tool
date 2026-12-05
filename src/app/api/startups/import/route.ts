import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getActiveUser } from "@/lib/default-user";
import { recomputeUserMatches } from "@/lib/recompute-matches";

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c.length > 0)) rows.push(row);
  }
  return rows;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const csvText = typeof body.csv === "string" ? body.csv : "";
    if (!csvText.trim()) {
      return NextResponse.json({ error: "CSV content is empty." }, { status: 400 });
    }

    const rows = parseCsvRows(csvText);
    if (rows.length < 2) {
      return NextResponse.json(
        { error: "CSV must include a header row and at least one startup row." },
        { status: 400 }
      );
    }

    const headers = rows[0].map((h) => h.toLowerCase().trim());
    const idx = (name: string) => headers.indexOf(name);

    const reqCols = ["startup_name", "industry", "headquarters", "founder_name"];
    const missing = reqCols.filter((c) => idx(c) === -1);
    if (missing.length > 0) {
      return NextResponse.json(
        { error: `Missing required CSV columns: ${missing.join(", ")}` },
        { status: 400 }
      );
    }

    let createdStartups = 0;
    let createdFounders = 0;
    let skippedDuplicates = 0;

    for (const row of rows.slice(1)) {
      const startupName = row[idx("startup_name")]?.trim();
      const founderName = row[idx("founder_name")]?.trim();
      if (!startupName || !founderName) continue;

      const slug = slugify(startupName);
      const website = idx("website") >= 0 ? row[idx("website")] || null : null;
      const sourceUrl =
        (idx("startup_source_url") >= 0 && row[idx("startup_source_url")]) ||
        website ||
        "https://www.ycombinator.com/companies";

      let startup = await prisma.startup.findFirst({
        where: { OR: [{ slug }, { name: startupName }] },
      });

      if (!startup) {
        startup = await prisma.startup.create({
          data: {
            name: startupName,
            slug,
            oneLiner: idx("description") >= 0 ? row[idx("description")].slice(0, 140) : null,
            description:
              (idx("description") >= 0 && row[idx("description")]) ||
              `${startupName} (${row[idx("industry")]})`,
            industry: row[idx("industry")] || "SaaS",
            website,
            headquarters: row[idx("headquarters")] || "India",
            foundedYear:
              idx("founded_year") >= 0 && Number(row[idx("founded_year")])
                ? Number(row[idx("founded_year")])
                : null,
            stage: idx("stage") >= 0 ? row[idx("stage")] || "Not publicly available" : "Not publicly available",
            careersPage: idx("careers_page") >= 0 ? row[idx("careers_page")] || null : null,
            sourceUrl,
            completeness: 60,
          },
        });
        createdStartups++;
      }

      const existingFounder = await prisma.founder.findFirst({
        where: { startupId: startup.id, name: founderName },
      });
      if (existingFounder) {
        skippedDuplicates++;
        continue;
      }

      const email = idx("email") >= 0 ? row[idx("email")] || null : null;
      const emailStatus =
        idx("email_status") >= 0 && row[idx("email_status")]
          ? row[idx("email_status")]
          : email
          ? "Inferred"
          : "Unknown";

      await prisma.founder.create({
        data: {
          startupId: startup.id,
          name: founderName,
          designation:
            (idx("designation") >= 0 && row[idx("designation")]) || "Co-Founder",
          background:
            (idx("background") >= 0 && row[idx("background")]) || "Not publicly available",
          linkedinUrl: idx("linkedin_url") >= 0 ? row[idx("linkedin_url")] || null : null,
          sourceUrl:
            (idx("founder_source_url") >= 0 && row[idx("founder_source_url")]) ||
            sourceUrl,
          emails: {
            create: [
              {
                email,
                status: emailStatus,
                method: email ? "Imported from CSV" : "Not publicly available",
                syntaxValid: Boolean(email),
                sourceUrl,
              },
            ],
          },
        },
      });
      createdFounders++;
    }

    const user = await getActiveUser();
    if (user && createdFounders > 0) {
      await recomputeUserMatches(user.id);
    }

    return NextResponse.json({
      createdStartups,
      createdFounders,
      skippedDuplicates,
    });
  } catch (error) {
    console.error("POST /api/startups/import error:", error);
    return NextResponse.json({ error: "Failed to import CSV" }, { status: 500 });
  }
}
