import { describe, it, expect } from "vitest";
import { computeFounderMatch, computeCosineSimilarity } from "../src/lib/matching";
import { parseResumeText } from "../src/lib/resume-parser";
import { generatePersonalizedColdEmail } from "../src/lib/email-generator";
import { verifyEmailTechnicalChecks } from "../src/lib/email-verification";

describe("FounderReach AI Core Engine", () => {
  it("computes deterministic, explainable founder match scores out of 100", () => {
    const user = {
      location: "India",
      careerInterests: ["AI/ML", "Generative AI", "LLM Applications", "Backend Engineering"],
      preferredDomains: ["AI/ML", "SaaS", "Developer Tools"],
      preferredRoles: ["AI Engineer Intern", "Backend Developer Intern"],
      preferredLocations: ["India", "Bengaluru"],
      preferredStages: ["Early", "Seed"],
      skills: [
        { name: "Python", category: "Language" },
        { name: "TypeScript", category: "Language" },
        { name: "Next.js", category: "Framework" },
        { name: "FastAPI", category: "Framework" },
        { name: "RAG", category: "AI/ML" },
        { name: "LangChain", category: "AI/ML" },
        { name: "Docker", category: "Cloud" },
      ],
      experiences: [
        { company: "Ethnus", role: "MERN Stack Intern", description: "Built full-stack REST APIs" },
      ],
      projects: [
        {
          name: "VibeCode",
          description: "AI-powered web IDE with LLM workflows",
          techStack: ["Next.js", "TypeScript", "Generative AI"],
        },
      ],
    };

    const aiStartup = {
      name: "Clueso",
      oneLiner: "AI platform turning screen recordings into studio videos and docs",
      description: "Generative AI SaaS product built in Bengaluru for developer & customer workflows.",
      industry: "AI/ML",
      subindustry: "Generative AI",
      tags: ["Generative AI", "SaaS"],
      headquarters: "Bengaluru, KA, India",
      stage: "YC W23",
      careersPage: "https://www.ycombinator.com/companies/clueso/jobs",
    };

    const founder = {
      name: "Prajwal Prakash",
      designation: "Co-Founder & CTO",
      background: "CTO at Clueso. CS grad from IIT Madras, interned at Adobe AI.",
    };

    const m1 = computeFounderMatch(user, aiStartup, founder);
    const m2 = computeFounderMatch(user, aiStartup, founder);

    expect(m1.totalScore).toBe(m2.totalScore);
    expect(m1.totalScore).toBeGreaterThanOrEqual(70);
    expect(m1.totalScore).toBeLessThanOrEqual(100);
    expect(
      m1.skillScore + m1.domainScore + m1.experienceScore + m1.roleScore + m1.locationStageScore
    ).toBe(m1.totalScore);
    expect(m1.reasons.length).toBeGreaterThanOrEqual(3);
    expect(m1.overlapFacts.matchedSkills.length).toBeGreaterThan(0);
  });

  it("computes TF-IDF cosine similarity accurately", () => {
    const high = computeCosineSimilarity(
      "python fastapi langchain rag generative ai developer ide",
      "generative ai developer tools python rag platform"
    );
    const low = computeCosineSimilarity(
      "python fastapi langchain rag",
      "solar microgrid agricultural tractor logistics"
    );
    expect(high).toBeGreaterThan(low);
  });

  it("extracts structured fields from resume text without inventing missing info", () => {
    const sample = `
Samar Anand
samar.test@example.edu | India
https://github.com/Samar-111

EDUCATION
VIT Bhopal University
B.Tech Computer Science and Engineering (AI & ML) | 2027 | CGPA: 8.63/10

SKILLS
Python, TypeScript, React.js, Next.js, FastAPI, Docker, RAG, LangChain

PROJECTS
VibeCode: AI-powered web IDE built with Next.js and TypeScript
MedQueue AI: AI-assisted emergency triage queue using Python and FastAPI

EXPERIENCE
Ethnus | MERN Stack Intern
• Developed full-stack REST APIs with MongoDB and Node.js
`;
    const parsed = parseResumeText(sample);
    expect(parsed.fullName).toBe("Samar Anand");
    expect(parsed.email).toBe("samar.test@example.edu");
    expect(parsed.githubUrl).toBe("https://github.com/Samar-111");
    expect(parsed.linkedinUrl).toBeNull(); // Must NOT invent missing LinkedIn URL
    expect(parsed.educations[0]?.institution).toContain("VIT Bhopal");
    expect(parsed.educations[0]?.cgpa).toBe("8.63/10");
    expect(parsed.skills.map((s) => s.name)).toContain("FastAPI");
    expect(parsed.projects.length).toBeGreaterThanOrEqual(2);
    expect(parsed.experiences.length).toBeGreaterThanOrEqual(1);
  });

  it("generates factually grounded cold emails within target word length", async () => {
    const result = await generatePersonalizedColdEmail(
      {
        fullName: "Samar Anand",
        institution: "VIT Bhopal University",
        degree: "B.Tech CSE (AI & ML)",
        graduationYear: 2027,
        skills: ["Python", "Next.js", "TypeScript", "RAG"],
        projects: [{ name: "VibeCode", description: "AI-powered web IDE" }],
        experiences: [{ role: "MERN Stack Intern", company: "Ethnus" }],
        preferredRoles: ["AI Engineer Intern"],
        careerInterests: ["Generative AI"],
      },
      {
        founderName: "Akash Anand",
        designation: "Co-Founder & CEO",
        background: "Co-founder & CEO at Clueso.",
        companyName: "Clueso",
        companyOneLiner: "AI platform turning screen recordings into videos and docs",
        companyDescription: "AI video and documentation automation.",
        industry: "AI/ML",
        headquarters: "Bengaluru, KA, India",
      },
      {
        matchedSkills: ["Python", "Next.js", "TypeScript"],
        matchedDomains: ["AI/ML"],
        matchedProjects: ["VibeCode"],
        matchedExperiences: ["MERN Stack Intern (Ethnus)"],
        locationMatch: "Bengaluru, KA, India",
        founderHighlight: null,
        semanticSimilarity: 0.32,
      },
      "concise"
    );

    expect(result.subject).toContain("Clueso");
    expect(result.body).toContain("Hi Akash");
    expect(result.body).toContain("VibeCode");
    expect(result.body).toContain("VIT Bhopal University");
    expect(result.wordCount).toBeGreaterThanOrEqual(65);
    expect(result.wordCount).toBeLessThanOrEqual(145);
    expect(result.factsUsed.length).toBeGreaterThanOrEqual(3);
  });

  it("flags invalid syntax and disposable email domains accurately", async () => {
    const badSyntax = await verifyEmailTechnicalChecks("not-an-email");
    expect(badSyntax.syntaxValid).toBe(false);
    expect(badSyntax.mxValid).toBe(false);

    const disposable = await verifyEmailTechnicalChecks("test@mailinator.com");
    expect(disposable.syntaxValid).toBe(true);
    expect(disposable.disposable).toBe(true);
  });
});
