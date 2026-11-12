import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fulfillCheckoutSession, TIER_CONFIG } from "@/lib/stripe";
import crypto from "crypto";

const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || "";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const sig = req.headers.get("stripe-signature");

    let event: any = null;

    // Verify Stripe signature if secret is provided
    if (STRIPE_WEBHOOK_SECRET && sig) {
      try {
        const parts = sig.split(",");
        const timestampPart = parts.find((p) => p.startsWith("t="))?.replace("t=", "");
        const sigPart = parts.find((p) => p.startsWith("v1="))?.replace("v1=", "");

        if (!timestampPart || !sigPart) {
          return NextResponse.json({ error: "Invalid signature format" }, { status: 400 });
        }

        const signedPayload = `${timestampPart}.${rawBody}`;
        const hmac = crypto
          .createHmac("sha256", STRIPE_WEBHOOK_SECRET)
          .update(signedPayload)
          .digest("hex");

        if (hmac !== sigPart) {
          return NextResponse.json({ error: "Signature mismatch" }, { status: 400 });
        }

        event = JSON.parse(rawBody);
      } catch (err) {
        console.error("Signature verification error:", err);
        return NextResponse.json({ error: "Webhook verification failed" }, { status: 400 });
      }
    } else {
      // Local dev fallback
      event = JSON.parse(rawBody);
    }

    if (event?.type === "checkout.session.completed") {
      const session = event.data?.object;
      const companyId = session?.client_reference_id || session?.metadata?.companyId;
      const tier = (session?.metadata?.tier || "SPRINT") as "SPRINT" | "PRO" | "ENTERPRISE";
      const credits = parseInt(session?.metadata?.credits || "1", 10);
      const sessionId = session?.id || "unknown";

      if (companyId) {
        await fulfillCheckoutSession({
          sessionId,
          companyId,
          tier,
          credits,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook processing error:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
