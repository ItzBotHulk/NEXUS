import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const currentUserEmail = session?.user?.email;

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
      take: 50,
    });

    const leaderboard = profiles.map((p, idx) => ({
      rank: idx + 1,
      name: p.user.username,
      rankTitle: p.currentRank,
      rating: p.rating,
      wins: p.battlesWon,
      solved: p.easySolved + p.mediumSolved + p.hardSolved,
      xp: `${p.xp.toLocaleString()} XP`,
      isUser: Boolean(currentUserEmail && p.user.email === currentUserEmail),
    }));

    return NextResponse.json(leaderboard);
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
  }
}
