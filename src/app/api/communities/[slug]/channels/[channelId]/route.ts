import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string; channelId: string }> }
) {
  try {
    const { slug, channelId } = await params;
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string })?.id;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const community = await prisma.community.findUnique({
      where: { slug },
      include: { members: true, channels: true },
    });

    if (!community) {
      return NextResponse.json({ error: "Community not found" }, { status: 404 });
    }

    const member = community.members.find((m) => m.userId === userId);
    if (!member || (member.role !== "OWNER" && member.role !== "ADMIN")) {
      return NextResponse.json({ error: "Only server owners or admins can delete channels" }, { status: 403 });
    }

    if (community.channels.length <= 1) {
      return NextResponse.json({ error: "Cannot delete the last remaining channel" }, { status: 400 });
    }

    await prisma.channel.delete({
      where: { id: channelId },
    });

    return NextResponse.json({ success: true, deletedChannelId: channelId });
  } catch (error) {
    console.error("DELETE channel error:", error);
    return NextResponse.json({ error: "Failed to delete channel" }, { status: 500 });
  }
}
