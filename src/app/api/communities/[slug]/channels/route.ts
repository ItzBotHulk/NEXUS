import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createChannelSchema = z.object({
  name: z.string().min(2).max(40),
  type: z.enum(["TEXT", "VOICE"]).default("TEXT"),
});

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
      include: { members: true },
    });

    if (!community) {
      return NextResponse.json({ error: "Community not found" }, { status: 404 });
    }

    const member = community.members.find((m) => m.userId === userId);
    if (!member || (member.role !== "OWNER" && member.role !== "ADMIN")) {
      return NextResponse.json({ error: "Only server owners or admins can create channels" }, { status: 403 });
    }

    const body = await req.json();
    const validation = createChannelSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.flatten() }, { status: 400 });
    }

    const formattedName = validation.data.name.trim().toLowerCase().replace(/\s+/g, "-");

    const newChannel = await prisma.channel.create({
      data: {
        communityId: community.id,
        name: formattedName,
        type: validation.data.type,
      },
    });

    return NextResponse.json(newChannel, { status: 201 });
  } catch (error) {
    console.error("POST /api/communities/[slug]/channels error:", error);
    return NextResponse.json({ error: "Failed to create channel" }, { status: 500 });
  }
}
