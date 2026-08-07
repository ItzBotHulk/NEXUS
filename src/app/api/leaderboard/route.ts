import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const profiles = await prisma.profile.findMany({
      include: {
        user: {
          select: {
            username: true,
            email: true,
            image: true,
          },
        },
      },
      orderBy: { rating: "desc" },
      take: 20,
    });

    const leaderboard = profiles.map((p, idx) => ({
      rank: idx + 1,
      name: p.user.username,
      rankTitle: p.currentRank,
      rating: p.rating,
      wins: p.battlesWon,
      solved: p.easySolved + p.mediumSolved + p.hardSolved,
      xp: `${p.xp.toLocaleString()} XP`,
      isUser: p.user.email === "alex@nexus.dev",
    }));

    return NextResponse.json(leaderboard);
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
  }
}
