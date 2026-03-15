import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLevelInfo } from "@/lib/gameLogic";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const userId = (session.user as { id?: string }).id!;
  const { id: challengeId } = await params;

  try {
    const [challenge, userChallenge, user] = await Promise.all([
      prisma.challenge.findUnique({ where: { id: challengeId } }),
      prisma.userChallenge.findUnique({
        where: { userId_challengeId: { userId, challengeId } },
      }),
      prisma.user.findUnique({ where: { id: userId } }),
    ]);

    if (!challenge) return NextResponse.json({ error: "挑战不存在" }, { status: 404 });
    if (!user) return NextResponse.json({ error: "用户不存在" }, { status: 404 });
    if (!userChallenge) return NextResponse.json({ error: "请先接受挑战" }, { status: 400 });
    if (userChallenge.status === "COMPLETED") {
      return NextResponse.json({ error: "你已完成这个挑战" }, { status: 400 });
    }

    const newXP = user.xp + challenge.xpReward;
    const newPoints = user.points + challenge.pointsReward;
    const newLevelInfo = getLevelInfo(newXP);
    const newLevel = newLevelInfo.level;

    // Update streak: check if completed yesterday or today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastActive = new Date(user.lastActive);
    lastActive.setHours(0, 0, 0, 0);
    const daysDiff = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));
    const newStreak = daysDiff <= 1 ? user.streak + 1 : 1;

    // Run updates in transaction
    const [updatedChallenge, updatedUser] = await prisma.$transaction([
      prisma.userChallenge.update({
        where: { userId_challengeId: { userId, challengeId } },
        data: {
          status: "COMPLETED",
          progress: 100,
          completedAt: new Date(),
        },
      }),
      prisma.user.update({
        where: { id: userId },
        data: {
          xp: newXP,
          points: newPoints,
          level: newLevel,
          streak: newStreak,
          lastActive: new Date(),
        },
      }),
    ]);

    // Award "初学者" badge on first completion
    const completedCount = await prisma.userChallenge.count({
      where: { userId, status: "COMPLETED" },
    });

    if (completedCount === 1) {
      const beginnerBadge = await prisma.badge.findFirst({ where: { name: "初学者" } });
      if (beginnerBadge) {
        await prisma.userBadge.upsert({
          where: { userId_badgeId: { userId, badgeId: beginnerBadge.id } },
          create: { userId, badgeId: beginnerBadge.id },
          update: {},
        });
      }
    }

    return NextResponse.json({
      success: true,
      xpReward: challenge.xpReward,
      pointsReward: challenge.pointsReward,
      newXP,
      newPoints,
      newLevel,
      levelUp: newLevel > user.level,
    });
  } catch (error) {
    console.error("Complete challenge error:", error);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
