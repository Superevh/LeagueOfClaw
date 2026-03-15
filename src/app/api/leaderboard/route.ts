import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "未登录" }, { status: 401 });

  try {
    const users = await prisma.user.findMany({
      take: 50,
      orderBy: { points: "desc" },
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
        _count: { select: { badges: true, challenges: true } },
      },
    });

    const entries = users.map((u, i) => ({ ...u, rank: i + 1 }));
    return NextResponse.json(entries);
  } catch (error) {
    console.error("Leaderboard error:", error);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
