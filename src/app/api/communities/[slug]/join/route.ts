import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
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

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
      },
    });

    if (!community) {
      return NextResponse.json({ error: "Community not found" }, { status: 404 });
    }

    const existingMember = await prisma.communityMember.findUnique({
      where: {
        communityId_userId: {
          communityId: community.id,
          userId,
        },
      },
    });

    const firstTextChannel = community.channels.find((ch) => ch.type === "TEXT") || community.channels[0];

    if (existingMember) {
      return NextResponse.json({
        message: "Already a member",
        role: existingMember.role,
        communityId: community.id,
        slug: community.slug,
        channelId: firstTextChannel?.id || "general",
      });
    }

    const member = await prisma.communityMember.create({
      data: {
        communityId: community.id,
        userId,
        role: "MEMBER",
      },
    });

    return NextResponse.json(
      {
        ...member,
        communityId: community.id,
        slug: community.slug,
        channelId: firstTextChannel?.id || "general",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/communities/[slug]/join error:", error);
    return NextResponse.json({ error: "Failed to join community" }, { status: 500 });
  }
}
