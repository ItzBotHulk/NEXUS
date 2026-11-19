import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ notifications: [], unreadCount: 0 });
    }

    let notifications = await prisma.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    // Seed welcoming notifications if brand new user has none
    if (notifications.length === 0) {
      const isCompany = (session.user as { role?: string })?.role === "COMPANY";
      const defaultNotes = isCompany
        ? [
            {
              userId: session.user.id,
              title: "Welcome to CodeQuest Enterprise",
              message: "Your recruiter workspace is ready. You have 1 complimentary challenge hosting credit!",
              type: "SUCCESS",
              link: "/company/challenges/create",
            },
            {
              userId: session.user.id,
              title: "Explore Elite Problem Bank",
              message: "Attach curated algorithmic challenges to your hiring hackathons.",
              type: "INFO",
              link: "/problems",
            },
          ]
        : [
            {
              userId: session.user.id,
              title: "Welcome to CodeQuest Arena!",
              message: "Sharpen your algorithmic skills in practice mode or challenge peers in 1v1 duels.",
              type: "SUCCESS",
              link: "/problems",
            },
            {
              userId: session.user.id,
              title: "Rating Gate Unlocked",
              message: "Compete in live battles to increase your rating and qualify for company hackathons.",
              type: "INFO",
              link: "/opportunities",
            },
          ];

      await prisma.notification.createMany({
        data: defaultNotes,
      });

      notifications = await prisma.notification.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: "desc" },
      });
    }

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return NextResponse.json({ notifications, unreadCount });
  } catch (error) {
    console.error("Notifications GET error:", error);
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 });
  }
}

const patchSchema = z.object({
  id: z.string().optional(),
  markAllRead: z.boolean().optional(),
});

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const parsed = patchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { id, markAllRead } = parsed.data;

    if (markAllRead) {
      await prisma.notification.updateMany({
        where: { userId: session.user.id, isRead: false },
        data: { isRead: true },
      });
      return NextResponse.json({ success: true, message: "All marked as read" });
    }

    if (id) {
      await prisma.notification.updateMany({
        where: { id, userId: session.user.id },
        data: { isRead: true },
      });
      return NextResponse.json({ success: true, message: "Notification marked read" });
    }

    return NextResponse.json({ error: "No action specified" }, { status: 400 });
  } catch (error) {
    console.error("Notifications PATCH error:", error);
    return NextResponse.json({ error: "Failed to update notification" }, { status: 500 });
  }
}
