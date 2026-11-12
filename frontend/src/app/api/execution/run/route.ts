import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { z } from "zod";
import { executeTestCases } from "@/lib/runner";
import { checkRateLimit } from "@/lib/rateLimit";

const runSchema = z.object({
  code: z.string().min(1, "Code cannot be empty"),
  language: z.string().min(1, "Language is required"),
  testCases: z.array(
    z.object({
      input: z.string(),
      expectedOutput: z.string(),
    })
  ).min(1, "At least one test case is required"),
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id || req.headers.get("x-forwarded-for") || "anonymous";

    // Rate limit: 20 run calls per minute
    const rate = checkRateLimit(`run:${userId}`, 20, 60000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: "Rate limit exceeded. Please wait a moment before running tests again.",
          resetInMs: rate.resetInMs,
        },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const result = runSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.errors[0]?.message || "Invalid payload" }, { status: 400 });
    }

    const { code, language, testCases } = result.data;

    const executionResult = await executeTestCases(code, language, testCases, false);

    return NextResponse.json(executionResult);
  } catch (error) {
    console.error("Execution error:", error);
    return NextResponse.json({ error: "Execution service error" }, { status: 500 });
  }
}
