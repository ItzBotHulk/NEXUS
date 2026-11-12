import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const moderationSchema = z.object({
  targetUserId: z.string(),
  action: z.enum(["KICK", "PROMOTE_ADMIN", "DEMOTE_MEMBER", "MUTE"]),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string })?.id;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const community = await prisma.community.findUnique({
      where: { slug },
      include: { members: true },
    });

    if (!community) {
      return NextResponse.json({ error: "Community not found" }, { status: 404 });
    }

    const currentMember = community.members.find((m) => m.userId === userId);
    if (!currentMember || (currentMember.role !== "OWNER" && currentMember.role !== "ADMIN")) {
      return NextResponse.json({ error: "Moderator permissions required" }, { status: 403 });
    }

    const body = await req.json();
    const validation = moderationSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.flatten() }, { status: 400 });
    }

    const { targetUserId, action } = validation.data;
    const targetMember = community.members.find((m) => m.userId === targetUserId);
    if (!targetMember) {
      return NextResponse.json({ error: "Target member not found in community" }, { status: 404 });
    }

    if (action === "KICK") {
      if (targetMember.role === "OWNER") {
        return NextResponse.json({ error: "Cannot kick server owner" }, { status: 400 });
      }
      await prisma.communityMember.delete({ where: { id: targetMember.id } });
      return NextResponse.json({ success: true, message: "Member kicked" });
    }

    if (action === "PROMOTE_ADMIN" && currentMember.role === "OWNER") {
      await prisma.communityMember.update({
        where: { id: targetMember.id },
        data: { role: "ADMIN" },
      });
      return NextResponse.json({ success: true, message: "Member promoted to Admin" });
    }

    if (action === "DEMOTE_MEMBER" && currentMember.role === "OWNER") {
      await prisma.communityMember.update({
        where: { id: targetMember.id },
        data: { role: "MEMBER" },
      });
      return NextResponse.json({ success: true, message: "Admin demoted to Member" });
    }

    return NextResponse.json({ success: true, action });
  } catch (error) {
    console.error("Moderation error:", error);
    return NextResponse.json({ error: "Moderation action failed" }, { status: 500 });
  }
}
