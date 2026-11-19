import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const userEmail = session?.user?.email || "alex@nexus.dev";

    let user = await prisma.user.findUnique({
      where: { email: userEmail },
      include: {
        profile: true,
        achievements: {
          include: { achievement: true },
        },
        _count: {
          select: { submissions: true },
        },
      },
    });

    if (!user) {
      // Fallback demo user if not logged in
      user = await prisma.user.findFirst({
        where: { role: "USER" },
        include: {
          profile: true,
          achievements: {
            include: { achievement: true },
          },
          _count: {
            select: { submissions: true },
          },
        },
      });
    }

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Ensure profile exists
    if (!user.profile) {
      const newProfile = await prisma.profile.create({
        data: {
          userId: user.id,
          bio: "Competitive Coder on CodeQuest.",
          country: "Global",
          languages: "JavaScript,Python,C++",
          currentRank: "BRONZE",
          rating: 1200,
          xp: 0,
        },
      });
      user = { ...user, profile: newProfile };
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return NextResponse.json({ error: "Failed to fetch user profile" }, { status: 500 });
  }
}
