import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import type { ParsedResumeData } from "./types";

const execFileAsync = promisify(execFile);

const SKILL_DICTIONARY: Array<{ name: string; aliases: string[]; category: string }> = [
  { name: "C++", aliases: ["c++", "cpp"], category: "Language" },
  { name: "Python", aliases: ["python"], category: "Language" },
  { name: "JavaScript", aliases: ["javascript", "js", "es6"], category: "Language" },
  { name: "TypeScript", aliases: ["typescript", "ts"], category: "Language" },
  { name: "Java", aliases: ["java"], category: "Language" },
  { name: "Go", aliases: ["golang"], category: "Language" },
  { name: "Rust", aliases: ["rust"], category: "Language" },
  { name: "SQL", aliases: ["sql"], category: "Language" },
  { name: "React.js", aliases: ["react.js", "reactjs", "react"], category: "Framework" },
  { name: "Next.js", aliases: ["next.js", "nextjs"], category: "Framework" },
  { name: "Node.js", aliases: ["node.js", "nodejs"], category: "Framework" },
  { name: "Express.js", aliases: ["express.js", "expressjs", "express"], category: "Framework" },
  { name: "FastAPI", aliases: ["fastapi"], category: "Framework" },
  { name: "Django", aliases: ["django"], category: "Framework" },
  { name: "Flask", aliases: ["flask"], category: "Framework" },
  { name: "Tailwind CSS", aliases: ["tailwind", "tailwindcss"], category: "Framework" },
  { name: "MongoDB", aliases: ["mongodb", "mongo"], category: "Database" },
  { name: "PostgreSQL", aliases: ["postgresql", "postgres"], category: "Database" },
  { name: "MySQL", aliases: ["mysql"], category: "Database" },
  { name: "Redis", aliases: ["redis"], category: "Database" },
  { name: "Prisma", aliases: ["prisma"], category: "Database" },
  { name: "Docker", aliases: ["docker"], category: "Cloud" },
  { name: "Kubernetes", aliases: ["kubernetes", "k8s"], category: "Cloud" },
  { name: "AWS", aliases: ["aws", "amazon web services"], category: "Cloud" },
  { name: "GCP", aliases: ["gcp", "google cloud"], category: "Cloud" },
  { name: "REST APIs", aliases: ["rest api", "rest apis", "restful"], category: "Technical" },
  { name: "GraphQL", aliases: ["graphql"], category: "Technical" },
  { name: "Machine Learning", aliases: ["machine learning", "ml"], category: "AI/ML" },
  { name: "Deep Learning", aliases: ["deep learning", "neural network"], category: "AI/ML" },
  { name: "Generative AI", aliases: ["generative ai", "genai", "llm", "llms", "large language model"], category: "AI/ML" },
  { name: "RAG", aliases: ["rag", "retrieval-augmented", "retrieval augmented"], category: "AI/ML" },
  { name: "LangChain", aliases: ["langchain"], category: "AI/ML" },
  { name: "LangGraph", aliases: ["langgraph"], category: "AI/ML" },
  { name: "PyTorch", aliases: ["pytorch"], category: "AI/ML" },
  { name: "TensorFlow", aliases: ["tensorflow"], category: "AI/ML" },
  { name: "Scikit-learn", aliases: ["scikit-learn", "sklearn"], category: "AI/ML" },
  { name: "Git", aliases: ["git", "github"], category: "Technical" },
  { name: "Linux", aliases: ["linux"], category: "Technical" },
];

async function extractWithPython(tmpPath: string): Promise<{ text: string; engine: string } | null> {
  try {
    const scriptPath = path.join(process.cwd(), "python", "parse_resume.py");
    await fs.access(scriptPath);
    const { stdout } = await execFileAsync("python", [scriptPath, tmpPath], {
      timeout: 15000,
      maxBuffer: 5 * 1024 * 1024,
    });
    const parsed = JSON.parse(stdout);
    if (parsed && typeof parsed.text === "string" && parsed.text.trim().length > 0) {
      return { text: parsed.text, engine: "python (pdfplumber/docx)" };
    }
  } catch {
    return null;
  }
  return null;
}

async function extractWithNode(buffer: Buffer, fileName: string): Promise<{ text: string; engine: string }> {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pdf")) {
    const pdfParse = (await import("pdf-parse")).default;
    const result = await pdfParse(buffer);
    return { text: result.text || "", engine: "node (pdf-parse)" };
  }
  if (lower.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return { text: result.value || "", engine: "node (mammoth)" };
  }
  return { text: buffer.toString("utf-8"), engine: "plain-text" };
}

export async function extractTextFromResumeFile(
  buffer: Buffer,
  fileName: string
): Promise<{ text: string; engine: string }> {
  const ext = path.extname(fileName).toLowerCase() || ".txt";
  const tmpFile = path.join(os.tmpdir(), `founderreach-resume-${Date.now()}${ext}`);
  try {
    await fs.writeFile(tmpFile, buffer);
    const pyResult = await extractWithPython(tmpFile);
    if (pyResult) {
      return pyResult;
    }
  } finally {
    await fs.unlink(tmpFile).catch(() => {});
  }
  return extractWithNode(buffer, fileName);
}

function splitSections(rawText: string): Record<string, string[]> {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const headings: Array<{ key: string; pattern: RegExp }> = [
    { key: "education", pattern: /^(education|academic background|academics)\b/i },
    { key: "experience", pattern: /^(experience|work experience|internships|employment)\b/i },
    { key: "projects", pattern: /^(projects|personal projects|academic projects|key projects)\b/i },
    { key: "skills", pattern: /^(skills|technical skills|technologies|core competencies)\b/i },
    { key: "achievements", pattern: /^(achievements|honors|awards|certifications|accomplishments)\b/i },
    { key: "summary", pattern: /^(summary|profile|objective|about me)\b/i },
  ];

  const sections: Record<string, string[]> = { header: [] };
  let current = "header";

  for (const line of lines) {
    const clean = line.replace(/[:\-_]+$/, "").trim();
    const matched = clean.length <= 45 ? headings.find((h) => h.pattern.test(clean)) : undefined;
    if (matched) {
      current = matched.key;
      if (!sections[current]) sections[current] = [];
      continue;
    }
    if (!sections[current]) sections[current] = [];
    sections[current].push(line);
  }
  return sections;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function detectSkills(text: string): Array<{ name: string; category: string }> {
  const found: Array<{ name: string; category: string }> = [];
  const lower = text.toLowerCase();
  for (const skill of SKILL_DICTIONARY) {
    const hit = skill.aliases.some((alias) => {
      if (alias === "c++") return /(^|[\s,;|(/])c\+\+([\s,;|)/.]|$)/i.test(text);
      const pattern = new RegExp(`(^|[\\s,;|(/•-])${escapeRegex(alias)}([\\s,;|)/.s]|$)`, "i");
      return pattern.test(lower);
    });
    if (hit) {
      found.push({ name: skill.name, category: skill.category });
    }
  }
  return found;
}

function parseEducations(lines: string[]) {
  if (!lines || lines.length === 0) return [];
  const joined = lines.join("\n");
  const educations: ParsedResumeData["educations"] = [];

  const cgpaMatch = joined.match(/(?:CGPA|GPA)\s*[:\-]?\s*([0-9]+(?:\.[0-9]+)?(?:\s*\/\s*10|\s*\/\s*4)?)/i);
  const yearMatch = joined.match(/\b(201[5-9]|202[0-9]|2030)\b/g);
  const gradYear = yearMatch ? Number(yearMatch[yearMatch.length - 1]) : null;

  const instLine =
    lines.find((l) => /(university|institute|college|school|iit|nit|vit|iiit|bits)/i.test(l)) || lines[0];
  const degreeLine =
    lines.find((l) => /(b\.?tech|m\.?tech|b\.?e\.?|b\.?sc|m\.?sc|bachelor|master|computer science|engineering)/i.test(l)) ||
    (lines.length > 1 ? lines[1] : "Undergraduate / Degree Program");

  if (instLine) {
    educations.push({
      institution: instLine.replace(/\|.*$/, "").trim().slice(0, 120),
      degree: degreeLine.replace(/\|.*$/, "").trim().slice(0, 140),
      fieldOfStudy: /artificial intelligence|ai\s*&?\s*ml/i.test(joined)
        ? "Computer Science & AI/ML"
        : /computer science/i.test(joined)
        ? "Computer Science"
        : null,
      graduationYear: gradYear,
      cgpa: cgpaMatch ? cgpaMatch[1].replace(/\s+/g, "") : null,
    });
  }
  return educations;
}

function parseExperiences(lines: string[]): ParsedResumeData["experiences"] {
  if (!lines || lines.length === 0) return [];
  const items: ParsedResumeData["experiences"] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("•") || line.startsWith("-") || line.startsWith("*")) {
      if (items.length > 0) {
        const clean = line.replace(/^[•\-*]\s*/, "");
        items[items.length - 1].description = items[items.length - 1].description
          ? `${items[items.length - 1].description} ${clean}`
          : clean;
      }
      continue;
    }
    if (line.length < 110 && (/\bintern|engineer|developer|analyst|associate|fellow/i.test(line) || /\|/.test(line) || /\b20\d{2}\b/.test(line))) {
      const parts = line.split(/\s*[|–—-]\s*/).filter(Boolean);
      const role = parts[0] || line;
      const company = parts[1] || (lines[i + 1] && !lines[i + 1].startsWith("•") ? lines[i + 1] : "Organization");
      const durMatch = line.match(/((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+20\d{2}(?:\s*[-–]\s*(?:Present|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+20\d{2}))?)/i);
      items.push({
        company: company.slice(0, 90),
        role: role.slice(0, 90),
        duration: durMatch ? durMatch[1] : null,
        description: null,
        isInternship: /intern/i.test(line),
      });
    }
  }
  return items.slice(0, 6);
}

function parseProjects(lines: string[]): ParsedResumeData["projects"] {
  if (!lines || lines.length === 0) return [];
  const projects: ParsedResumeData["projects"] = [];
  for (const line of lines) {
    if (line.startsWith("•") || line.startsWith("-") || line.startsWith("*")) {
      if (projects.length > 0) {
        const clean = line.replace(/^[•\-*]\s*/, "");
        projects[projects.length - 1].description = projects[projects.length - 1].description
          ? `${projects[projects.length - 1].description} ${clean}`
          : clean;
        const extraTech = detectSkills(clean).map((s) => s.name);
        projects[projects.length - 1].techStack = Array.from(
          new Set([...projects[projects.length - 1].techStack, ...extraTech])
        );
      }
      continue;
    }
    if (line.length <= 120) {
      const parts = line.split(/\s*[|–—:]\s*/).filter(Boolean);
      const name = parts[0]?.replace(/^\d+\.\s*/, "").trim();
      if (name && name.length >= 2) {
        const rest = parts.slice(1).join(" - ");
        projects.push({
          name: name.slice(0, 80),
          description: rest || null,
          techStack: detectSkills(line).map((s) => s.name),
        });
      }
    }
  }
  return projects.slice(0, 8);
}

export function parseResumeText(rawText: string, engine = "deterministic"): ParsedResumeData {
  const sections = splitSections(rawText);
  const headerText = (sections.header || []).join("\n");

  const emailMatch = rawText.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/);
  const githubMatch = rawText.match(/https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9_-]+/i);
  const linkedinMatch = rawText.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+/i);

  const firstHeaderLine = (sections.header || []).find(
    (l) => !/@/.test(l) && !/http/i.test(l) && !/\+?\d{8,}/.test(l) && l.split(/\s+/).length <= 5
  );

  const skills = detectSkills(rawText);
  const educations = parseEducations(sections.education || []);
  const experiences = parseExperiences(sections.experience || []);
  const projects = parseProjects(sections.projects || []);
  const achievements = (sections.achievements || [])
    .map((l) => l.replace(/^[•\-*]\s*/, "").trim())
    .filter((l) => l.length > 5)
    .slice(0, 6);

  const skillNames = new Set(skills.map((s) => s.name));
  const interests: string[] = [];
  if (skillNames.has("Generative AI") || skillNames.has("RAG") || skillNames.has("LangChain") || skillNames.has("Machine Learning")) {
    interests.push("AI/ML", "Generative AI", "LLM Applications");
  }
  if (skillNames.has("Node.js") || skillNames.has("FastAPI") || skillNames.has("PostgreSQL") || skillNames.has("MongoDB")) {
    interests.push("Backend Engineering");
  }
  if (skillNames.has("React.js") || skillNames.has("Next.js") || skillNames.has("TypeScript")) {
    interests.push("Full-Stack Development");
  }
  if (/\bsaas\b/i.test(rawText)) interests.push("SaaS");
  if (/\bfintech\b/i.test(rawText)) interests.push("Fintech");

  const preferredRoles: string[] = [];
  if (interests.includes("Backend Engineering")) preferredRoles.push("Backend Developer Intern");
  if (interests.includes("Full-Stack Development")) preferredRoles.push("Full Stack Developer Intern");
  if (interests.includes("AI/ML")) preferredRoles.push("AI Engineer Intern");
  if (preferredRoles.length === 0 || skills.length > 0) preferredRoles.push("Software Engineer Intern");

  const locMatch = headerText.match(/\b(India|Bengaluru|Bangalore|Mumbai|Delhi|Gurugram|Hyderabad|Pune|Chennai|Noida|Bhopal)\b/i);

  return {
    rawText,
    engine,
    fullName: firstHeaderLine ? firstHeaderLine.trim() : null,
    email: emailMatch ? emailMatch[0] : null,
    location: locMatch ? locMatch[1] : null,
    githubUrl: githubMatch ? githubMatch[0] : null,
    linkedinUrl: linkedinMatch ? linkedinMatch[0] : null,
    bio: (sections.summary || []).join(" ").slice(0, 400) || null,
    educations,
    skills,
    experiences,
    projects,
    achievements,
    careerInterests: Array.from(new Set(interests)),
    preferredRoles: Array.from(new Set(preferredRoles)),
  };
}
