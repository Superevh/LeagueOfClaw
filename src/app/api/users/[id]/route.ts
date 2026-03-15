import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const { id } = await params;

  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        image: true,
        points: true,
        level: true,
        xp: true,
        streak: true,
        bio: true,
        createdAt: true,
        _count: { select: { badges: true } },
        badges: {
          include: { badge: true },
          take: 10,
          orderBy: { earnedAt: "desc" },
        },
        challenges: {
          where: { status: "COMPLETED" },
          include: { challenge: true },
          take: 6,
          orderBy: { completedAt: "desc" },
        },
      },
    });

    if (!user) return NextResponse.json({ error: "用户不存在" }, { status: 404 });

    return NextResponse.json(user);
  } catch (error) {
    console.error("Get user error:", error);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
