import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import GameHeader from "@/components/GameHeader";
import LeaderboardTable from "@/components/LeaderboardTable";
import type { LeaderboardEntry } from "@/types";

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const userId = (session.user as { id?: string }).id!;
  const params = await searchParams;
  const period = params.period ?? "all";

  const user = await prisma.user.findUnique({ where: { id: userId } });

  // Leaderboard — sorted by points
  const topUsers = await prisma.user.findMany({
    take: 50,
    orderBy: { points: "desc" },
    include: {
      _count: { select: { badges: true } },
      challenges: {
        where: { status: "COMPLETED" },
        select: { id: true },
      },
    },
  });

  const entries: LeaderboardEntry[] = topUsers.map((u, i) => ({
    id: u.id,
    name: u.name,
    image: u.image,
    points: u.points,
    level: u.level,
    xp: u.xp,
    streak: u.streak,
    bio: u.bio,
    createdAt: u.createdAt.toISOString(),
    rank: i + 1,
    completedChallenges: u.challenges.length,
    _count: { challenges: u._count.badges, badges: u._count.badges },
  }));

  // Current user rank
  const currentUserRank = entries.findIndex((e) => e.id === userId) + 1;

  return (
    <div className="min-h-screen bg-game-bg bg-game-pattern">
      <GameHeader userXP={user?.xp ?? 0} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-game-gold mb-2">🏆 排行榜</h1>
          <p className="text-game-muted">
            全服最强爪士榜单，你能登顶吗？
          </p>
        </div>

        {/* Current user rank badge */}
        {currentUserRank > 0 && (
          <div className="mb-6 p-4 bg-game-purple/10 border border-game-purple/30 rounded-xl flex items-center gap-4">
            <div className="text-3xl font-bold text-game-purple-light">
              #{currentUserRank}
            </div>
            <div>
              <div className="font-semibold text-game-text">你目前的排名</div>
              <div className="text-sm text-game-muted">
                {user?.points.toLocaleString()} 积分
                {currentUserRank > 1 && ` · 距第 ${currentUserRank - 1} 名还差 ${(entries[currentUserRank - 2].points - (user?.points ?? 0)).toLocaleString()} 积分`}
              </div>
            </div>
          </div>
        )}

        {/* Top 3 podium */}
        {entries.length >= 3 && (
          <div className="grid grid-cols-3 gap-3 mb-8">
            {/* 2nd place */}
            <div className="flex flex-col items-center pt-8">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gray-600 to-gray-800 flex items-center justify-center text-2xl font-bold text-white mb-2">
                {entries[1].name?.[0]?.toUpperCase()}
              </div>
              <div className="text-2xl mb-1">🥈</div>
              <div className="text-sm font-bold text-gray-300 text-center">{entries[1].name}</div>
              <div className="text-xs text-game-muted">{entries[1].points.toLocaleString()} 分</div>
            </div>

            {/* 1st place */}
            <div className="flex flex-col items-center">
              <div className="text-2xl mb-1">👑</div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-500 to-yellow-800 flex items-center justify-center text-3xl font-bold text-white mb-2 shadow-glow-gold">
                {entries[0].name?.[0]?.toUpperCase()}
              </div>
              <div className="text-2xl mb-1">🥇</div>
              <div className="text-sm font-bold text-yellow-400 text-center">{entries[0].name}</div>
              <div className="text-xs text-game-muted">{entries[0].points.toLocaleString()} 分</div>
            </div>

            {/* 3rd place */}
            <div className="flex flex-col items-center pt-8">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-700 to-orange-900 flex items-center justify-center text-2xl font-bold text-white mb-2">
                {entries[2].name?.[0]?.toUpperCase()}
              </div>
              <div className="text-2xl mb-1">🥉</div>
              <div className="text-sm font-bold text-orange-400 text-center">{entries[2].name}</div>
              <div className="text-xs text-game-muted">{entries[2].points.toLocaleString()} 分</div>
            </div>
          </div>
        )}

        {/* Full list */}
        <LeaderboardTable entries={entries} currentUserId={userId} />
      </main>
    </div>
  );
}
