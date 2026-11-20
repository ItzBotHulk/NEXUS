import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const session = await getServerSession(authOptions);
    let userId = (session?.user as { id?: string })?.id;

    if (!userId && session?.user?.email) {
      const dbUser = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { id: true },
      });
      userId = dbUser?.id;
    }

    const cleanSlug = slug.toLowerCase().trim().replace(/^#/, "");
    const community = await prisma.community.findFirst({
      where: {
        OR: [
          { slug: cleanSlug },
          { id: cleanSlug },
          ...(cleanSlug === "codequest-official" || cleanSlug === "codequest" ? [{ slug: "nexus-official" }] : []),
          ...(cleanSlug === "nexus-official" ? [{ slug: "codequest-official" }] : []),
        ],
      },
      include: {
        channels: {
          orderBy: { createdAt: "asc" },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                image: true,
                role: true,
                profile: {
                  select: { currentRank: true, rating: true },
                },
              },
            },
          },
        },
        owner: {
          select: { id: true, username: true },
        },
      },
    });

    if (!community) {
      return NextResponse.json({ error: "Community not found" }, { status: 404 });
    }

    const currentMember = userId ? community.members.find((m) => m.userId === userId) : null;

    return NextResponse.json({
      ...community,
      currentUserRole: currentMember?.role || null,
      isJoined: !!currentMember,
    });
  } catch (error) {
    console.error("GET /api/communities/[slug] error:", error);
    return NextResponse.json({ error: "Failed to fetch community" }, { status: 500 });
  }
}
