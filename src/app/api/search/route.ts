import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q")?.trim();

    if (!query || query.length < 2) {
      return NextResponse.json({
        problems: [],
        users: [],
        communities: [],
        challenges: [],
      });
    }

    const [problems, users, communities, challenges] = await Promise.all([
      // 1. Search Problems
      prisma.problem.findMany({
        where: {
          OR: [
            { title: { contains: query } },
            { category: { contains: query } },
            { description: { contains: query } },
          ],
        },
        select: {
          id: true,
          title: true,
          slug: true,
          difficulty: true,
          category: true,
        },
        take: 5,
      }),

      // 2. Search Users (Developers)
      prisma.user.findMany({
        where: {
          role: "USER",
          OR: [
            { username: { contains: query } },
          ],
        },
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
        take: 4,
      }),

      // 3. Search Communities
      prisma.community.findMany({
        where: {
          OR: [
            { name: { contains: query } },
            { slug: { contains: query } },
            { description: { contains: query } },
          ],
        },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          _count: { select: { members: true } },
        },
        take: 3,
      }),

      // 4. Search Company Challenges
      prisma.companyChallenge.findMany({
        where: {
          status: "ACTIVE",
          OR: [
            { title: { contains: query } },
            { jobRole: { contains: query } },
            { description: { contains: query } },
          ],
        },
        select: {
          id: true,
          title: true,
          slug: true,
          jobRole: true,
          minRatingRequired: true,
          company: {
            select: { name: true },
          },
        },
        take: 4,
      }),
    ]);

    return NextResponse.json({
      problems,
      users,
      communities,
      challenges,
    });
  } catch (error) {
    console.error("Global search error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
