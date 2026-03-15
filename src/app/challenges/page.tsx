import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import GameHeader from "@/components/GameHeader";
import ChallengeCard from "@/components/ChallengeCard";
import type { ChallengeData } from "@/types";

export default async function ChallengesPage({
  searchParams,
}: {
  searchParams: Promise<{ difficulty?: string; type?: string; category?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const userId = (session.user as { id?: string }).id!;
  const params = await searchParams;
  const { difficulty, type, category } = params;

  const user = await prisma.user.findUnique({ where: { id: userId } });

  const where: Record<string, unknown> = { isActive: true };
  if (difficulty) where.difficulty = difficulty;
  if (type) where.type = type;
  if (category) where.category = category;

  const [challenges, userChallenges, categories] = await Promise.all([
    prisma.challenge.findMany({ where, orderBy: [{ difficulty: "asc" }, { createdAt: "asc" }] }),
    prisma.userChallenge.findMany({ where: { userId }, select: { challengeId: true, status: true, progress: true } }),
    prisma.challenge.findMany({ where: { isActive: true }, select: { category: true }, distinct: ["category"] }),
  ]);

  const userStatusMap = new Map(userChallenges.map((uc) => [uc.challengeId, { status: uc.status, progress: uc.progress }]));

  const challengeData: ChallengeData[] = challenges.map((c) => {
    const userInfo = userStatusMap.get(c.id);
    return {
      ...c,
      type: c.type as ChallengeData["type"],
      difficulty: c.difficulty as ChallengeData["difficulty"],
      userStatus: userInfo?.status as ChallengeData["userStatus"],
      userProgress: userInfo?.progress,
    };
  });

  const totalCount = challengeData.length;
  const completedCount = challengeData.filter((c) => c.userStatus === "COMPLETED").length;
  const inProgressCount = challengeData.filter((c) => c.userStatus === "IN_PROGRESS").length;

  const filterLinks = (key: string, value: string, label: string, current?: string) => {
    const isActive = current === value;
    return { key, value, label, isActive };
  };

  const difficulties = [
    filterLinks("difficulty", "NORMAL", "普通", difficulty),
    filterLinks("difficulty", "ELITE", "精英", difficulty),
    filterLinks("difficulty", "LEGENDARY", "传说", difficulty),
  ];

  const types = [
    filterLinks("type", "CONFIG", "⚙️ 配置", type),
    filterLinks("type", "QUIZ", "📝 测验", type),
    filterLinks("type", "STREAK", "🔥 连续", type),
    filterLinks("type", "TIMED", "⏱️ 限时", type),
  ];

  return (
    <div className="min-h-screen bg-game-bg bg-game-pattern">
      <GameHeader userXP={user?.xp ?? 0} />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-game-text mb-2">⚔️ 挑战大厅</h1>
          <p className="text-game-muted">
            完成挑战获取积分和 XP，共 {totalCount} 个挑战 · {completedCount} 已完成 · {inProgressCount} 进行中
          </p>
        </div>

        {/* Progress overview */}
        <div className="mb-6 bg-game-card border border-game-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-game-muted">总体进度</span>
            <span className="text-sm font-bold text-game-green">
              {totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%
            </span>
          </div>
          <div className="h-2 bg-game-border rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-green-700 to-game-green rounded-full transition-all"
              style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 space-y-3">
          {/* Difficulty filter */}
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-game-muted">难度：</span>
            <a
              href="/challenges"
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                !difficulty ? "bg-game-purple/20 border-game-purple/50 text-game-purple-light" : "border-game-border text-game-muted hover:border-game-purple/30"
              }`}
            >
              全部
            </a>
            {difficulties.map((f) => (
              <a
                key={f.value}
                href={`/challenges?difficulty=${f.value}${type ? `&type=${type}` : ""}${category ? `&category=${category}` : ""}`}
                className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                  f.isActive ? "bg-game-purple/20 border-game-purple/50 text-game-purple-light" : "border-game-border text-game-muted hover:border-game-purple/30"
                }`}
              >
                {f.label}
              </a>
            ))}
          </div>

          {/* Type filter */}
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-game-muted">类型：</span>
            <a
              href="/challenges"
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                !type ? "bg-game-purple/20 border-game-purple/50 text-game-purple-light" : "border-game-border text-game-muted hover:border-game-purple/30"
              }`}
            >
              全部
            </a>
            {types.map((f) => (
              <a
                key={f.value}
                href={`/challenges?type=${f.value}${difficulty ? `&difficulty=${difficulty}` : ""}${category ? `&category=${category}` : ""}`}
                className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                  f.isActive ? "bg-game-purple/20 border-game-purple/50 text-game-purple-light" : "border-game-border text-game-muted hover:border-game-purple/30"
                }`}
              >
                {f.label}
              </a>
            ))}
          </div>

          {/* Category filter */}
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-game-muted">分类：</span>
            <a
              href="/challenges"
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                !category ? "bg-game-purple/20 border-game-purple/50 text-game-purple-light" : "border-game-border text-game-muted hover:border-game-purple/30"
              }`}
            >
              全部
            </a>
            {categories.map((c) => (
              <a
                key={c.category}
                href={`/challenges?category=${encodeURIComponent(c.category)}${difficulty ? `&difficulty=${difficulty}` : ""}${type ? `&type=${type}` : ""}`}
                className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                  category === c.category ? "bg-game-purple/20 border-game-purple/50 text-game-purple-light" : "border-game-border text-game-muted hover:border-game-purple/30"
                }`}
              >
                {c.category}
              </a>
            ))}
          </div>
        </div>

        {/* Challenge grid */}
        {challengeData.length === 0 ? (
          <div className="text-center py-20 text-game-muted">
            <div className="text-5xl mb-4">🔍</div>
            <p>没有找到符合条件的挑战</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {challengeData.map((challenge) => (
              <ChallengeCard key={challenge.id} challenge={challenge} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
