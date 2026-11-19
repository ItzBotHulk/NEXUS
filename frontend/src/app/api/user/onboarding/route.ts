import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BUSINESS_RULES, getTierForRating } from "@/config/businessRules";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { score, answers } = body;

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { profile: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const currentRating = user.profile?.rating || BUSINESS_RULES.STARTING_RATING;

    // Diagnostic calibration:
    // 0-1 correct -> starting 1000 (Bronze I)
    // 2 correct -> 1050 (Bronze II)
    // 3 correct -> 1100 (Bronze III)
    let newRating: number = BUSINESS_RULES.STARTING_RATING;
    let earnedXp = 50;

    if (score === 2) {
      newRating = 1050;
      earnedXp = 100;
    } else if (score >= 3) {
      newRating = 1100;
      earnedXp = 150;
    }

    const ratingDelta = newRating - currentRating;

    // Update profile
    const updatedProfile = await prisma.profile.upsert({
      where: { userId: user.id },
      update: {
        rating: newRating,
        xp: { increment: earnedXp },
      },
      create: {
        userId: user.id,
        rating: newRating,
        xp: earnedXp,
        currentRank: "BRONZE",
      },
    });

    // Record RatingHistory if calibrated
    if (ratingDelta !== 0) {
      await prisma.ratingHistory.create({
        data: {
          userId: user.id,
          oldRating: currentRating,
          newRating: newRating,
          ratingChange: ratingDelta,
        },
      });
    }

    const tier = getTierForRating(newRating);

    return NextResponse.json({
      success: true,
      rating: newRating,
      ratingDelta,
      tier,
      xpEarned: earnedXp,
      checklist: {
        diagnosticComplete: true,
        firstSolve: (user.profile?.easySolved || 0) + (user.profile?.mediumSolved || 0) + (user.profile?.hardSolved || 0) > 0,
        firstBattle: (user.profile?.battlesPlayed || 0) > 0,
        voiceJoined: false,
      },
    });
  } catch (error) {
    console.error("Onboarding API error:", error);
    return NextResponse.json({ error: "Failed to process onboarding diagnostic" }, { status: 500 });
  }
}
