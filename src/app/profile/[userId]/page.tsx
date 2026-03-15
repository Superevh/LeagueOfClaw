import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import GameHeader from "@/components/GameHeader";
import XPBar from "@/components/XPBar";
import StatsCard from "@/components/StatsCard";
import { BadgeGrid } from "@/components/BadgeDisplay";
import ChallengeCard from "@/components/ChallengeCard";
import type { ChallengeData, BadgeData } from "@/types";

export default async function OtherPlayerProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const currentUserId = (session.user as { id?: string }).id!;
  const { userId } = await params;

  // Redirect to own profile
  if (userId === currentUserId) redirect("/profile");

  const [currentUser, targetUser, userChallenges, userBadges] = await Promise.all([
    prisma.user.findUnique({ where: { id: currentUserId } }),
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.userChallenge.findMany({
      where: { userId, status: "COMPLETED" },
      include: { challenge: true },
      orderBy: { completedAt: "desc" },
      take: 6,
    }),
    prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
      orderBy: { earnedAt: "desc" },
    }),
  ]);

  if (!targetUser) notFound();

  const rank = await prisma.user.count({ where: { points: { gt: targetUser.points } } });

  const badges: BadgeData[] = userBadges.map((ub) => ({
    id: ub.badge.id,
    name: ub.badge.name,
    description: ub.badge.description,
    icon: ub.badge.icon,
    rarity: ub.badge.rarity as BadgeData["rarity"],
    earnedAt: ub.earnedAt.toISOString(),
  }));

  const totalCompleted = await prisma.userChallenge.count({
    where: { userId, status: "COMPLETED" },
  });

  // Compare with current user
  const pointsDiff = targetUser.points - (currentUser?.points ?? 0);
  const levelDiff = targetUser.level - (currentUser?.level ?? 0);

  return (
    <div className="min-h-screen bg-game-bg bg-game-pattern">
      <GameHeader userXP={currentUser?.xp ?? 0} />

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Back */}
        <a href="/leaderboard" className="inline-flex items-center gap-2 text-game-muted hover:text-game-text transition-colors mb-2 text-sm">
          ← 返回排行榜
        </a>

        {/* Profile header */}
        <div className="bg-game-card border border-game-border rounded-2xl p-6">
          <div className="flex items-start gap-6">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-game-cyan/50 to-blue-900 flex items-center justify-center text-5xl font-bold text-white shrink-0">
              {targetUser.name?.[0]?.toUpperCase() ?? "?"}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1 flex-wrap">
                <h1 className="text-3xl font-bold text-game-text">{targetUser.name ?? "爪士"}</h1>
                <span className="text-sm bg-game-purple/20 text-game-purple-light border border-game-purple/30 px-2 py-0.5 rounded-full">
                  Lv.{targetUser.level}
                </span>
                <span className="text-sm bg-game-gold/10 text-game-gold border border-game-gold/30 px-2 py-0.5 rounded-full">
                  #{rank + 1} 全服
                </span>
              </div>
              <p className="text-game-muted mb-4">{targetUser.bio ?? "这位爪士还没有写简介..."}</p>
              <XPBar xp={targetUser.xp} />
            </div>
          </div>
        </div>

        {/* Comparison with self */}
        {currentUser && (
          <div className="bg-game-card border border-game-border rounded-2xl p-5">
            <h2 className="font-bold text-game-text mb-4 text-sm flex items-center gap-2">
              ⚖️ 与你的对比
            </h2>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-xs text-game-muted mb-1">积分差距</div>
                <div className={`font-bold ${pointsDiff > 0 ? "text-game-red" : "text-game-green"}`}>
                  {pointsDiff > 0 ? `+${pointsDiff.toLocaleString()}` : pointsDiff.toLocaleString()}
                </div>
                <div className="text-xs text-game-muted">
                  {pointsDiff > 0 ? "他领先你" : "你领先他"}
                </div>
              </div>
              <div>
                <div className="text-xs text-game-muted mb-1">等级差距</div>
                <div className={`font-bold ${levelDiff > 0 ? "text-game-red" : "text-game-green"}`}>
                  {levelDiff > 0 ? `+${levelDiff}` : levelDiff} 级
                </div>
              </div>
              <div>
                <div className="text-xs text-game-muted mb-1">连续天数</div>
                <div className={`font-bold ${targetUser.streak > (currentUser.streak ?? 0) ? "text-game-red" : "text-game-green"}`}>
                  {targetUser.streak} 天
                </div>
                <div className="text-xs text-game-muted">你: {currentUser.streak} 天</div>
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard icon="🏆" label="总积分" value={targetUser.points.toLocaleString()} color="text-game-gold" />
          <StatsCard icon="✅" label="完成挑战" value={totalCompleted} color="text-game-green" />
          <StatsCard icon="🔥" label="连续天数" value={`${targetUser.streak} 天`} color="text-orange-400" />
          <StatsCard icon="🎖️" label="徽章数量" value={badges.length} color="text-game-purple-light" />
        </div>

        {/* Badges */}
        {badges.length > 0 && (
          <div className="bg-game-card border border-game-border rounded-2xl p-6">
            <BadgeGrid badges={badges} title="🎖️ 已获得徽章" />
          </div>
        )}

        {/* Recent completions */}
        {userChallenges.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-game-text flex items-center gap-2 mb-4">
              ✅ 近期完成的挑战
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {userChallenges.map((uc) => (
                <ChallengeCard
                  key={uc.id}
                  challenge={{
                    ...uc.challenge,
                    type: uc.challenge.type as ChallengeData["type"],
                    difficulty: uc.challenge.difficulty as ChallengeData["difficulty"],
                    userStatus: "COMPLETED",
                    userProgress: 100,
                  }}
                />
              ))}
            </div>
          </section>
        )}

        <div className="text-center text-xs text-game-muted">
          加入于 {new Date(targetUser.createdAt).toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" })}
        </div>
      </main>
    </div>
  );
}
