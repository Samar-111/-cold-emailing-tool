import { NextRequest, NextResponse } from "next/server";
import { extractTextFromResumeFile, parseResumeText } from "@/lib/resume-parser";

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB limit
const ALLOWED_EXTENSIONS = new Set([".pdf", ".docx", ".txt"]);

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Please upload a PDF, DOCX, or TXT resume file." },
        { status: 400 }
      );
    }

    const fileName = file.name || "resume.pdf";
    const lower = fileName.toLowerCase();
    const ext = ALLOWED_EXTENSIONS.has(lower.slice(lower.lastIndexOf(".")))
      ? lower.slice(lower.lastIndexOf("."))
      : "";

    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported file format. Only PDF, DOCX, and TXT resumes are allowed." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json({ error: "Uploaded file is empty." }, { status: 400 });
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Resume file exceeds the 5 MB safety limit." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const { text, engine } = await extractTextFromResumeFile(buffer, fileName);

    if (!text || text.trim().length < 20) {
      return NextResponse.json(
        {
          error:
            "Could not extract readable text from this file. If it is a scanned image PDF, please upload a text-based PDF or DOCX.",
        },
        { status: 422 }
      );
    }

    const structured = parseResumeText(text, engine);

    return NextResponse.json({
      fileName,
      fileSize: file.size,
      parsed: structured,
    });
  } catch (error) {
    console.error("POST /api/resume/parse error:", error);
    return NextResponse.json(
      { error: "Failed to parse resume securely. Please verify the file is valid." },
      { status: 500 }
    );
  }
}
