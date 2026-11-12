import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ friendId: string }> }
) {
  try {
    const { friendId } = await params;
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string })?.id;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let dmCommunity = await prisma.community.findUnique({
      where: { slug: "nexus-direct-messages" },
    });

    if (!dmCommunity) {
      dmCommunity = await prisma.community.create({
        data: {
          name: "Direct Messages",
          slug: "nexus-direct-messages",
          description: "Private 1-on-1 direct message channels",
          ownerId: userId,
        },
      });
    }

    const sortedIds = [userId, friendId].sort();
    const channelName = `dm-${sortedIds[0].slice(0, 8)}-${sortedIds[1].slice(0, 8)}`;

    let dmChannel = await prisma.channel.findFirst({
      where: {
        communityId: dmCommunity.id,
        name: channelName,
      },
    });

    if (!dmChannel) {
      dmChannel = await prisma.channel.create({
        data: {
          communityId: dmCommunity.id,
          name: channelName,
          type: "TEXT",
        },
      });
    }

    return NextResponse.json({
      channel: dmChannel,
      communitySlug: dmCommunity.slug,
    });
  } catch (error) {
    console.error("GET DM channel error:", error);
    return NextResponse.json({ error: "Failed to access DM channel" }, { status: 500 });
  }
}
