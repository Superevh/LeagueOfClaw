import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import GameHeader from "@/components/GameHeader";
import XPBar from "@/components/XPBar";
import StatsCard from "@/components/StatsCard";
import { BadgeGrid } from "@/components/BadgeDisplay";
import ChallengeCard from "@/components/ChallengeCard";
import type { ChallengeData, BadgeData } from "@/types";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const userId = (session.user as { id?: string }).id!;

  const [user, userChallenges, userBadges] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.userChallenge.findMany({
      where: { userId },
      include: { challenge: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
      orderBy: { earnedAt: "desc" },
    }),
  ]);

  if (!user) redirect("/login");

  // Calculate rank
  const rank = await prisma.user.count({
    where: { points: { gt: user.points } },
  });

  const completed = userChallenges.filter((uc) => uc.status === "COMPLETED");
  const inProgress = userChallenges.filter((uc) => uc.status === "IN_PROGRESS");

  const badges: BadgeData[] = userBadges.map((ub) => ({
    id: ub.badge.id,
    name: ub.badge.name,
    description: ub.badge.description,
    icon: ub.badge.icon,
    rarity: ub.badge.rarity as BadgeData["rarity"],
    earnedAt: ub.earnedAt.toISOString(),
  }));

  const formatChallenge = (uc: (typeof userChallenges)[0]): ChallengeData => ({
    ...uc.challenge,
    type: uc.challenge.type as ChallengeData["type"],
    difficulty: uc.challenge.difficulty as ChallengeData["difficulty"],
    userStatus: uc.status as ChallengeData["userStatus"],
    userProgress: uc.progress,
  });

  return (
    <div className="min-h-screen bg-game-bg bg-game-pattern">
      <GameHeader userXP={user.xp} />

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Profile header */}
        <div className="bg-game-card border border-game-border rounded-2xl p-6">
          <div className="flex items-start gap-6">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-game-purple to-purple-900 flex items-center justify-center text-5xl font-bold text-white shrink-0">
              {user.name?.[0]?.toUpperCase() ?? "?"}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1 flex-wrap">
                <h1 className="text-3xl font-bold text-game-text">{user.name ?? "爪士"}</h1>
                <span className="text-sm bg-game-purple/20 text-game-purple-light border border-game-purple/30 px-2 py-0.5 rounded-full">
                  Lv.{user.level}
                </span>
                <span className="text-sm bg-game-gold/10 text-game-gold border border-game-gold/30 px-2 py-0.5 rounded-full">
                  #{rank + 1} 全服
                </span>
              </div>
              <p className="text-game-muted mb-4">{user.bio ?? "这个爪士还没有写简介..."}</p>
              <XPBar xp={user.xp} />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard icon="🏆" label="总积分" value={user.points.toLocaleString()} color="text-game-gold" />
          <StatsCard icon="✅" label="完成挑战" value={completed.length} color="text-game-green" />
          <StatsCard icon="🔥" label="连续天数" value={`${user.streak} 天`} color="text-orange-400" />
          <StatsCard icon="🎖️" label="徽章数量" value={badges.length} color="text-game-purple-light" />
        </div>

        {/* Badges */}
        {badges.length > 0 && (
          <div className="bg-game-card border border-game-border rounded-2xl p-6">
            <BadgeGrid badges={badges} title="🎖️ 已获得徽章" />
          </div>
        )}

        {/* In progress */}
        {inProgress.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-game-text flex items-center gap-2 mb-4">
              ⚔️ 进行中 ({inProgress.length})
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {inProgress.map((uc) => (
                <ChallengeCard key={uc.id} challenge={formatChallenge(uc)} />
              ))}
            </div>
          </section>
        )}

        {/* Completed challenges */}
        {completed.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-game-text flex items-center gap-2 mb-4">
              ✅ 已完成 ({completed.length})
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {completed.map((uc) => (
                <ChallengeCard key={uc.id} challenge={formatChallenge(uc)} />
              ))}
            </div>
          </section>
        )}

        {/* Join date */}
        <div className="text-center text-xs text-game-muted">
          加入于 {new Date(user.createdAt).toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" })}
        </div>
      </main>
    </div>
  );
}
