import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: challengeId } = await params;
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    const challenge = await prisma.companyChallenge.findUnique({
      where: { id: challengeId },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            logo: true,
            industry: true,
            website: true,
            isVerified: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                profile: {
                  select: {
                    rating: true,
                    currentRank: true,
                  },
                },
              },
            },
          },
          orderBy: { score: "desc" },
        },
      },
    });

    if (!challenge) {
      return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
    }

    // Parse problem IDs and fetch problems
    let problemList: any[] = [];
    try {
      const problemIds: string[] = JSON.parse(challenge.problemIds || "[]");
      if (problemIds.length > 0) {
        problemList = await prisma.problem.findMany({
          where: { id: { in: problemIds } },
          select: {
            id: true,
            title: true,
            slug: true,
            difficulty: true,
            category: true,
            acceptanceRate: true,
          },
        });
      }
    } catch (e) {
      console.error("Error parsing problemIds:", e);
    }

    // Check if the current user is registered
    const myParticipant = userId
      ? challenge.participants.find((p) => p.userId === userId) || null
      : null;

    return NextResponse.json({
      challenge,
      problems: problemList,
      isRegistered: Boolean(myParticipant),
      myParticipant,
    });
  } catch (error) {
    console.error("Error fetching challenge details:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
