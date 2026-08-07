import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;

    const problem = await prisma.problem.findUnique({
      where: { slug },
      include: {
        testCases: {
          select: {
            id: true,
            input: true,
            expectedOutput: true,
            isHidden: true,
            explanation: true,
          },
        },
      },
    });

    if (!problem) {
      return NextResponse.json({ error: "Problem not found" }, { status: 404 });
    }

    // Safely parse JSON strings for SQLite
    let starterCodeObj = {};
    let hintsArr = [];

    try {
      starterCodeObj = typeof problem.starterCode === "string" ? JSON.parse(problem.starterCode) : problem.starterCode;
    } catch (e) {
      starterCodeObj = {};
    }

    try {
      hintsArr = typeof problem.hints === "string" ? JSON.parse(problem.hints) : problem.hints;
    } catch (e) {
      hintsArr = [];
    }

    return NextResponse.json({
      ...problem,
      starterCode: starterCodeObj,
      hints: hintsArr,
    });
  } catch (error) {
    console.error("Error fetching problem detail:", error);
    return NextResponse.json({ error: "Failed to fetch problem" }, { status: 500 });
  }
}
