import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getActiveUser } from "@/lib/default-user";

const AuthSchema = z.object({
  mode: z.enum(["login", "signup", "demo"]),
  fullName: z.string().min(2).max(120).optional(),
  email: z.string().email().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = AuthSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid name and email address." },
        { status: 400 }
      );
    }

    const { mode, fullName, email } = parsed.data;
    const active = await getActiveUser();

    if (mode === "demo") {
      return NextResponse.json({
        authenticated: true,
        redirectTo: "/dashboard",
        user: {
          name: active?.profile?.fullName || "Samar Anand",
          email: active?.profile?.email || "samar.anand@vitbhopal.ac.in",
        },
      });
    }

    if (mode === "login") {
      if (!email) {
        return NextResponse.json({ error: "Email is required." }, { status: 400 });
      }
      const normalized = email.trim().toLowerCase();
      if (active && active.email.toLowerCase() === normalized) {
        return NextResponse.json({
          authenticated: true,
          redirectTo: "/dashboard",
          user: { name: active.name, email: active.email },
        });
      }
      return NextResponse.json(
        {
          error:
            "No workspace found for that email. Create a profile on Sign Up or continue with the Demo Workspace.",
        },
        { status: 404 }
      );
    }

    // mode === "signup": update workspace profile name/email and route to guided onboarding
    if (!fullName || !email) {
      return NextResponse.json(
        { error: "Full name and email are required to start onboarding." },
        { status: 400 }
      );
    }

    if (active && active.profile) {
      await prisma.$transaction([
        prisma.user.update({
          where: { id: active.id },
          data: { name: fullName.trim(), email: email.trim().toLowerCase() },
        }),
        prisma.userProfile.update({
          where: { id: active.profile.id },
          data: {
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
          },
        }),
      ]);
    }

    return NextResponse.json({
      authenticated: true,
      redirectTo: "/profile",
      user: { name: fullName.trim(), email: email.trim().toLowerCase() },
    });
  } catch (error) {
    console.error("POST /api/auth error:", error);
    return NextResponse.json({ error: "Authentication request failed." }, { status: 500 });
  }
}
