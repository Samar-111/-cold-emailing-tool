import { prisma } from "./db";
import { computeFounderMatch } from "./matching";

export async function recomputeUserMatches(userId: string): Promise<number> {
  const profile = await prisma.userProfile.findUnique({
    where: { userId },
    include: {
      skills: true,
      experiences: true,
      projects: true,
    },
  });

  if (!profile) return 0;

  const parseArr = (raw: string): string[] => {
    try {
      const val = JSON.parse(raw);
      return Array.isArray(val) ? val : [];
    } catch {
      return [];
    }
  };

  const userInput = {
    location: profile.location || "",
    careerInterests: parseArr(profile.careerInterests),
    preferredDomains: parseArr(profile.preferredDomains),
    preferredRoles: parseArr(profile.preferredRoles),
    preferredLocations: parseArr(profile.preferredLocations),
    preferredStages: parseArr(profile.preferredStages),
    skills: profile.skills.map((s) => ({ name: s.name, category: s.category })),
    experiences: profile.experiences.map((e) => ({
      company: e.company,
      role: e.role,
      description: e.description,
    })),
    projects: profile.projects.map((p) => ({
      name: p.name,
      description: p.description,
      techStack: parseArr(p.techStack),
    })),
  };

  const [founders, dismissedRows] = await Promise.all([
    prisma.founder.findMany({ include: { startup: true } }),
    prisma.match.findMany({
      where: { userId, dismissed: true },
      select: { founderId: true },
    }),
  ]);

  const dismissedSet = new Set(dismissedRows.map((d) => d.founderId));

  const rows = founders.map((founder) => {
    const startupTags = parseArr(founder.startup.tags);
    const result = computeFounderMatch(
      userInput,
      {
        name: founder.startup.name,
        oneLiner: founder.startup.oneLiner,
        description: founder.startup.description,
        industry: founder.startup.industry,
        subindustry: founder.startup.subindustry,
        tags: startupTags,
        headquarters: founder.startup.headquarters,
        stage: founder.startup.stage,
        careersPage: founder.startup.careersPage,
      },
      {
        name: founder.name,
        designation: founder.designation,
        background: founder.background,
      }
    );

    return {
      userId,
      founderId: founder.id,
      totalScore: result.totalScore,
      skillScore: result.skillScore,
      domainScore: result.domainScore,
      experienceScore: result.experienceScore,
      roleScore: result.roleScore,
      locationStageScore: result.locationStageScore,
      semanticScore: result.semanticScore,
      primaryConnection: result.primaryConnection,
      reasons: JSON.stringify(result.reasons),
      overlapFacts: JSON.stringify(result.overlapFacts),
      dismissed: dismissedSet.has(founder.id),
    };
  });

  await prisma.$transaction([
    prisma.match.deleteMany({ where: { userId } }),
    prisma.match.createMany({ data: rows }),
  ]);

  return founders.length;
}
