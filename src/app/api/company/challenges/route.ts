import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createChallengeSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  jobRole: z.string().optional(),
  salaryRange: z.string().optional(),
  location: z.string().optional().default("Remote"),
  minRatingRequired: z.number().int().min(1000).max(3000).default(1200),
  durationMinutes: z.number().int().min(15).max(300).default(90),
  problemIds: z.array(z.string()).default([]),
  prizePool: z.string().optional(),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const isPublic = searchParams.get("public") === "true";

    if (isPublic) {
      // Public listing for developers on /opportunities
      const session = await getServerSession(authOptions);
      const userId = session?.user?.id;

      const challenges = await prisma.companyChallenge.findMany({
        where: {
          status: { in: ["ACTIVE", "UPCOMING"] },
        },
        include: {
          company: {
            select: {
              id: true,
              name: true,
              logo: true,
              industry: true,
              isVerified: true,
            },
          },
          participants: userId
            ? {
                where: { userId },
                select: { id: true, status: true, score: true },
              }
            : false,
          _count: {
            select: { participants: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      const formatted = challenges.map((ch) => ({
        ...ch,
        isRegistered: Boolean(ch.participants && ch.participants.length > 0),
        myParticipant: ch.participants?.[0] || null,
      }));

      return NextResponse.json(formatted);
    }

    // Company private dashboard view
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const company = await prisma.company.findUnique({
      where: { userId: session.user.id },
    });

    if (!company) {
      return NextResponse.json(
        { error: "Company profile not found for this account" },
        { status: 404 }
      );
    }

    const challenges = await prisma.companyChallenge.findMany({
      where: { companyId: company.id },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true,
                profile: true,
              },
            },
          },
          orderBy: { score: "desc" },
        },
        _count: {
          select: { participants: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      company,
      challenges,
    });
  } catch (error) {
    console.error("Error fetching company challenges:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const company = await prisma.company.findUnique({
      where: { userId: session.user.id },
    });

    if (!company) {
      return NextResponse.json(
        { error: "Only registered company accounts can create challenges" },
        { status: 403 }
      );
    }

    // Check challenge credits
    if (company.challengeCredits <= 0) {
      return NextResponse.json(
        {
          error:
            "You have used all challenge credits. Please upgrade your plan or purchase a Challenge Sprint pass.",
          needsUpgrade: true,
        },
        { status: 402 }
      );
    }

    const body = await req.json();
    const result = createChallengeSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const {
      title,
      description,
      jobRole,
      salaryRange,
      location,
      minRatingRequired,
      durationMinutes,
      problemIds,
      prizePool,
    } = result.data;

    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    const slug = `${baseSlug}-${Math.random().toString(36).substring(2, 6)}`;

    // Create challenge and deduct 1 credit
    const [challenge] = await prisma.$transaction([
      prisma.companyChallenge.create({
        data: {
          companyId: company.id,
          title,
          slug,
          description,
          jobRole: jobRole || null,
          salaryRange: salaryRange || null,
          location: location || "Remote",
          minRatingRequired,
          durationMinutes,
          problemIds: JSON.stringify(problemIds),
          prizePool: prizePool || null,
          status: "ACTIVE",
        },
      }),
      prisma.company.update({
        where: { id: company.id },
        data: { challengeCredits: { decrement: 1 } },
      }),
    ]);

    return NextResponse.json(
      { message: "Challenge published successfully", challenge },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating challenge:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
