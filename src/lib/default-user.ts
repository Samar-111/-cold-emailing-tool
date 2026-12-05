import { prisma } from "./db";

export async function getActiveUser() {
  const user = await prisma.user.findFirst({
    orderBy: { createdAt: "asc" },
    include: {
      profile: {
        include: {
          educations: true,
          experiences: true,
          projects: true,
          skills: true,
        },
      },
    },
  });
  return user;
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function computeProfileCompletion(profile: {
  fullName: string;
  email: string;
  location: string;
  bio: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  careerInterests: string;
  preferredRoles: string;
  educations: unknown[];
  experiences: unknown[];
  projects: unknown[];
  skills: unknown[];
} | null): number {
  if (!profile) return 0;
  const interests = safeJsonParse<string[]>(profile.careerInterests, []);
  const roles = safeJsonParse<string[]>(profile.preferredRoles, []);
  const checks = [
    Boolean(profile.fullName.trim()),
    Boolean(profile.email.trim()),
    Boolean(profile.location.trim()),
    Boolean(profile.bio?.trim()),
    Boolean(profile.githubUrl?.trim() || profile.linkedinUrl?.trim()),
    profile.educations.length > 0,
    profile.skills.length >= 3,
    profile.projects.length > 0,
    profile.experiences.length > 0,
    interests.length > 0 && roles.length > 0,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
