import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTierForRating } from "@/config/businessRules";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;

    const user = await prisma.user.findFirst({
      where: {
        username: { equals: username },
        role: "USER",
      },
      select: {
        id: true,
        username: true,
        image: true,
        createdAt: true,
        profile: {
          select: {
            bio: true,
            country: true,
            languages: true,
            currentRank: true,
            rating: true,
            xp: true,
            easySolved: true,
            mediumSolved: true,
            hardSolved: true,
            battlesPlayed: true,
            battlesWon: true,
            currentStreak: true,
            longestStreak: true,
          },
        },
        achievements: {
          select: {
            unlockedAt: true,
            achievement: {
              select: {
                code: true,
                name: true,
                description: true,
                icon: true,
              },
            },
          },
        },
        submissions: {
          where: { status: "ACCEPTED" },
          take: 10,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            language: true,
            executionTime: true,
            memory: true,
            createdAt: true,
            problem: {
              select: {
                title: true,
                slug: true,
                difficulty: true,
                category: true,
              },
            },
          },
        },
        ratingHistories: {
          take: 15,
          orderBy: { createdAt: "asc" },
          select: {
            oldRating: true,
            newRating: true,
            ratingChange: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Developer profile not found" }, { status: 404 });
    }

    const rating = user.profile?.rating || 1000;
    const tier = getTierForRating(rating);

    return NextResponse.json({
      user: {
        ...user,
        tier,
      },
    });
  } catch (error) {
    console.error("Public profile API error:", error);
    return NextResponse.json({ error: "Failed to load public profile" }, { status: 500 });
  }
}
