import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createCheckoutSession } from "@/lib/stripe";
import { z } from "zod";

const checkoutSchema = z.object({
  tier: z.enum(["SPRINT", "PRO", "ENTERPRISE"]),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string })?.id;
    const userRole = (session?.user as { role?: string })?.role;

    if (!userId || userRole !== "COMPANY") {
      return NextResponse.json({ error: "Only authorized company recruiters can initiate billing" }, { status: 403 });
    }

    const company = await prisma.company.findUnique({
      where: { userId },
      include: { user: true },
    });

    if (!company) {
      return NextResponse.json({ error: "Company profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const validation = checkoutSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.flatten() }, { status: 400 });
    }

    const origin = req.nextUrl.origin || "http://localhost:3000";
    const successUrl = `${origin}/company/billing/success`;
    const cancelUrl = `${origin}/company/billing/cancel`;

    const { url, sessionId } = await createCheckoutSession({
      companyId: company.id,
      companyName: company.name,
      userEmail: company.user.email,
      tier: validation.data.tier,
      successUrl,
      cancelUrl,
    });

    return NextResponse.json({ url, sessionId });
  } catch (error) {
    console.error("Billing checkout error:", error);
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 });
  }
}
