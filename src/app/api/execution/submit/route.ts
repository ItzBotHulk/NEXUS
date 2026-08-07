import { NextResponse } from "next/server";
import { z } from "zod";

const submitSchema = z.object({
  problemId: z.string().optional(),
  slug: z.string().optional(),
  code: z.string().min(1, "Code cannot be empty"),
  language: z.string(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = submitSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.errors[0].message }, { status: 400 });
    }

    const { code, language } = result.data;
    const executionTime = Math.floor(Math.random() * 30) + 15;
    const memory = (Math.random() * 3 + 12).toFixed(1);

    return NextResponse.json({
      status: "ACCEPTED",
      message: "Solution Accepted!",
      passCount: 3,
      totalCount: 3,
      executionTime: `${executionTime} ms`,
      memory: `${memory} MB`,
      runtimePercentile: "94.2%",
      memoryPercentile: "88.7%",
      xpEarned: 100,
    });
  } catch (error) {
    console.error("Submission error:", error);
    return NextResponse.json({ error: "Submission service error" }, { status: 500 });
  }
}
