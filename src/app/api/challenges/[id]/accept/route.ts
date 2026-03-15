import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const userId = (session.user as { id?: string }).id!;
  const { id: challengeId } = await params;

  try {
    const challenge = await prisma.challenge.findUnique({ where: { id: challengeId } });
    if (!challenge) return NextResponse.json({ error: "挑战不存在" }, { status: 404 });

    const existing = await prisma.userChallenge.findUnique({
      where: { userId_challengeId: { userId, challengeId } },
    });

    if (existing?.status === "COMPLETED") {
      return NextResponse.json({ error: "你已经完成了这个挑战" }, { status: 400 });
    }

    if (existing?.status === "IN_PROGRESS") {
      return NextResponse.json({ error: "挑战已在进行中" }, { status: 400 });
    }

    const userChallenge = await prisma.userChallenge.upsert({
      where: { userId_challengeId: { userId, challengeId } },
      create: {
        userId,
        challengeId,
        status: "IN_PROGRESS",
        progress: 0,
        startedAt: new Date(),
      },
      update: {
        status: "IN_PROGRESS",
        progress: 0,
        startedAt: new Date(),
        completedAt: null,
      },
    });

    return NextResponse.json({ success: true, userChallenge });
  } catch (error) {
    console.error("Accept challenge error:", error);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
