import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Please log in to participate" }, { status: 401 });
    }

    const { id: challengeId } = await params;

    const [challenge, user] = await Promise.all([
      prisma.companyChallenge.findUnique({
        where: { id: challengeId },
        include: { company: true },
      }),
      prisma.user.findUnique({
        where: { id: session.user.id },
        include: { profile: true },
      }),
    ]);

    if (!challenge) {
      return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
    }

    if (!user || !user.profile) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 });
    }

    const userRating = user.profile.rating || 1200;
    const requiredRating = challenge.minRatingRequired || 1200;

    // THE RATING GATE CHECK
    if (userRating < requiredRating) {
      const deficit = requiredRating - userRating;
      const estimatedBattles = Math.ceil(deficit / 25);

      return NextResponse.json(
        {
          error: "Qualification Rating Gate Not Met",
          locked: true,
          requiredRating,
          userRating,
          deficit,
          message: `This challenge requires a minimum CodeQuest rating of ${requiredRating}. Your current rating is ${userRating}. Win ~${estimatedBattles} more battles in the Arena to unlock!`,
        },
        { status: 403 }
      );
    }

    // Check if already registered
    const existing = await prisma.challengeParticipant.findUnique({
      where: {
        challengeId_userId: {
          challengeId,
          userId: user.id,
        },
      },
    });

    if (existing) {
      return NextResponse.json({
        message: "You are already registered for this challenge.",
        participant: existing,
      });
    }

    // Register candidate
    const participant = await prisma.challengeParticipant.create({
      data: {
        challengeId,
        userId: user.id,
        status: "REGISTERED",
      },
    });

    return NextResponse.json({
      message: `Registration confirmed for ${challenge.title}!`,
      participant,
    });
  } catch (error) {
    console.error("Error registering for challenge:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
