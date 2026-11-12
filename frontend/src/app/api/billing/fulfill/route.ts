import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fulfillCheckoutSession, TIER_CONFIG } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string })?.id;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const company = await prisma.company.findUnique({
      where: { userId },
    });

    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    const body = await req.json();
    const { sessionId, tier = "SPRINT" } = body;
    const config = TIER_CONFIG[tier as "SPRINT" | "PRO" | "ENTERPRISE"] || TIER_CONFIG.SPRINT;

    const updated = await fulfillCheckoutSession({
      sessionId: sessionId || "simulated",
      companyId: company.id,
      tier: tier as "SPRINT" | "PRO" | "ENTERPRISE",
      credits: config.credits,
    });

    return NextResponse.json({
      success: true,
      challengeCredits: updated.challengeCredits,
      planTier: updated.planTier,
    });
  } catch (error) {
    console.error("Fulfill error:", error);
    return NextResponse.json({ error: "Fulfillment failed" }, { status: 500 });
  }
}
