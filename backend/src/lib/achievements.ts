import { prisma } from "./prisma.js";
import { Server as SocketIOServer } from "socket.io";

export async function checkAndUnlockAchievements(userId: string, io?: SocketIOServer) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        achievements: {
          include: { achievement: true },
        },
        battleParticipants: {
          include: { battle: true },
        },
        sentFriendships: { where: { status: "ACCEPTED" } },
        receivedFriendships: { where: { status: "ACCEPTED" } },
      },
    });

    if (!user || !user.profile) return [];

    const unlockedCodes = new Set(user.achievements.map((a) => a.achievement.code));
    const allAchievements = await prisma.achievement.findMany();
    const newlyUnlocked: any[] = [];

    const totalSolved =
      (user.profile.easySolved || 0) + (user.profile.mediumSolved || 0) + (user.profile.hardSolved || 0);
    const battlesWon = user.profile.battlesWon || 0;
    const streak = user.profile.currentStreak || 0;
    const totalFriends = user.sentFriendships.length + user.receivedFriendships.length;

    for (const ach of allAchievements) {
      if (unlockedCodes.has(ach.code)) continue;

      let shouldUnlock = false;

      switch (ach.code) {
        case "FIRST_BLOOD":
          if (totalSolved >= 1 || battlesWon >= 1) shouldUnlock = true;
          break;
        case "ALGO_APPRENTICE":
          if (totalSolved >= 10) shouldUnlock = true;
          break;
        case "BATTLE_CHAMPION":
          if (battlesWon >= 5) shouldUnlock = true;
          break;
        case "STREAK_7":
          if (streak >= 7) shouldUnlock = true;
          break;
        case "PAIR_PRO":
          if (totalFriends >= 1) shouldUnlock = true;
          break;
      }

      if (shouldUnlock) {
        await prisma.userAchievement.create({
          data: {
            userId: user.id,
            achievementId: ach.id,
          },
        });

        // Award XP Reward
        await prisma.profile.update({
          where: { userId: user.id },
          data: { xp: { increment: ach.xpReward } },
        });

        // Create celebratory notification
        await prisma.notification.create({
          data: {
            userId: user.id,
            title: `🏆 Achievement Unlocked: ${ach.name}!`,
            message: `Congratulations! You unlocked "${ach.name}" (${ach.description}) and earned +${ach.xpReward} XP.`,
            type: "SUCCESS",
            link: "/profile",
          },
        });

        newlyUnlocked.push(ach);

        if (io) {
          io.emit(`achievement:unlocked:${user.id}`, {
            achievement: ach,
            message: `Achievement Unlocked: ${ach.name}! +${ach.xpReward} XP`,
          });
        }
      }
    }

    return newlyUnlocked;
  } catch (error) {
    console.error("Error in checkAndUnlockAchievements:", error);
    return [];
  }
}
