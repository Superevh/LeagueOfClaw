import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import GameHeader from "@/components/GameHeader";
import XPBar from "@/components/XPBar";
import StatsCard from "@/components/StatsCard";
import ChallengeCard from "@/components/ChallengeCard";
import { BadgeGrid } from "@/components/BadgeDisplay";
import type { ChallengeData, BadgeData } from "@/types";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const userId = (session.user as { id?: string }).id!;

  const [user, activeChallenges, recentChallenges, userBadges] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.userChallenge.findMany({
      where: { userId, status: "IN_PROGRESS" },
      include: { challenge: true },
      take: 3,
      orderBy: { updatedAt: "desc" },
    }),
    prisma.userChallenge.findMany({
      where: { userId, status: "COMPLETED" },
      include: { challenge: true },
      take: 3,
      orderBy: { completedAt: "desc" },
    }),
    prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
      take: 8,
      orderBy: { earnedAt: "desc" },
    }),
  ]);

  if (!user) redirect("/login");

  const totalCompleted = await prisma.userChallenge.count({
    where: { userId, status: "COMPLETED" },
  });

  const formatChallengeData = (uc: {
    status: string;
    progress: number;
    challenge: {
      id: string;
      title: string;
      description: string;
      type: string;
      difficulty: string;
      xpReward: number;
      pointsReward: number;
      category: string;
      timeLimit: number | null;
      streakDays: number | null;
      steps: string | null;
      questions: string | null;
      isActive: boolean;
    };
  }): ChallengeData => ({
    ...uc.challenge,
    type: uc.challenge.type as ChallengeData["type"],
    difficulty: uc.challenge.difficulty as ChallengeData["difficulty"],
    userStatus: uc.status as ChallengeData["userStatus"],
    userProgress: uc.progress,
  });

  const badges: BadgeData[] = userBadges.map((ub) => ({
    id: ub.badge.id,
    name: ub.badge.name,
    description: ub.badge.description,
    icon: ub.badge.icon,
    rarity: ub.badge.rarity as BadgeData["rarity"],
    earnedAt: ub.earnedAt.toISOString(),
  }));

  return (
    <div className="min-h-screen bg-game-bg bg-game-pattern">
      <GameHeader userXP={user.xp} />

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Player card */}
        <div className="bg-game-card border border-game-border rounded-2xl p-6">
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-game-purple to-purple-900 flex items-center justify-center text-4xl font-bold text-white shrink-0">
              {user.name?.[0]?.toUpperCase() ?? "?"}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1 flex-wrap">
                <h1 className="text-2xl font-bold text-game-text">
                  {user.name ?? "爪士"}
                </h1>
                <span className="text-sm bg-game-purple/20 text-game-purple-light border border-game-purple/30 px-2 py-0.5 rounded-full">
                  Lv.{user.level}
                </span>
              </div>
              {user.bio && (
                <p className="text-game-muted text-sm mb-3">{user.bio}</p>
              )}
              <XPBar xp={user.xp} />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard icon="🏆" label="总积分" value={user.points.toLocaleString()} color="text-game-gold" />
          <StatsCard icon="⚔️" label="完成挑战" value={totalCompleted} color="text-game-green" />
          <StatsCard icon="🔥" label="连续天数" value={`${user.streak} 天`} color="text-orange-400" />
          <StatsCard icon="🎖️" label="徽章收集" value={badges.length} color="text-game-purple-light" />
        </div>

        {/* Active challenges */}
        {activeChallenges.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-game-text flex items-center gap-2">
                <span>⚔️</span> 进行中的挑战
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeChallenges.map((uc) => (
                <ChallengeCard key={uc.id} challenge={formatChallengeData(uc)} />
              ))}
            </div>
          </section>
        )}

        {/* Quick links */}
        <div className="grid sm:grid-cols-3 gap-4">
          <a
            href="/challenges"
            className="bg-game-card border border-game-border rounded-xl p-5 hover:border-game-purple/50 transition-all hover:shadow-glow-purple group"
          >
            <div className="text-3xl mb-2">⚔️</div>
            <div className="font-bold text-game-text group-hover:text-game-purple-light transition-colors">
              浏览所有挑战
            </div>
            <div className="text-sm text-game-muted mt-1">接受新挑战，获取奖励</div>
          </a>
          <a
            href="/leaderboard"
            className="bg-game-card border border-game-border rounded-xl p-5 hover:border-game-gold/50 transition-all hover:shadow-glow-gold group"
          >
            <div className="text-3xl mb-2">🏆</div>
            <div className="font-bold text-game-text group-hover:text-game-gold-light transition-colors">
              查看排行榜
            </div>
            <div className="text-sm text-game-muted mt-1">你现在在第几名？</div>
          </a>
          <a
            href="/profile"
            className="bg-game-card border border-game-border rounded-xl p-5 hover:border-game-cyan/50 transition-all hover:shadow-glow-cyan group"
          >
            <div className="text-3xl mb-2">👤</div>
            <div className="font-bold text-game-text group-hover:text-game-cyan transition-colors">
              我的档案
            </div>
            <div className="text-sm text-game-muted mt-1">查看你的成就与进度</div>
          </a>
        </div>

        {/* Recent completions */}
        {recentChallenges.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-game-text flex items-center gap-2 mb-4">
              <span>✅</span> 近期完成
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentChallenges.map((uc) => (
                <ChallengeCard key={uc.id} challenge={formatChallengeData(uc)} />
              ))}
            </div>
          </section>
        )}

        {/* Badges */}
        {badges.length > 0 && (
          <section>
            <BadgeGrid badges={badges} title="🎖️ 我的徽章" />
          </section>
        )}
      </main>
    </div>
  );
}
