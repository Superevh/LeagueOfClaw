import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import GameHeader from "@/components/GameHeader";
import { DIFFICULTY_CONFIG, TYPE_CONFIG } from "@/lib/gameLogic";
import ChallengeActions from "./ChallengeActions";

export default async function ChallengePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const userId = (session.user as { id?: string }).id!;
  const { id } = await params;

  const [user, challenge, userChallenge] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.challenge.findUnique({ where: { id } }),
    prisma.userChallenge.findUnique({ where: { userId_challengeId: { userId, challengeId: id } } }),
  ]);

  if (!challenge) notFound();
  if (!user) redirect("/login");

  const diffConfig = DIFFICULTY_CONFIG[challenge.difficulty as keyof typeof DIFFICULTY_CONFIG];
  const typeConfig = TYPE_CONFIG[challenge.type as keyof typeof TYPE_CONFIG];
  const steps: string[] = challenge.steps ? JSON.parse(challenge.steps) : [];
  const questions: Array<{ q: string; options: string[]; answer: number }> = challenge.questions
    ? JSON.parse(challenge.questions)
    : [];

  const status = userChallenge?.status ?? "NOT_STARTED";

  return (
    <div className="min-h-screen bg-game-bg bg-game-pattern">
      <GameHeader userXP={user.xp} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Back */}
        <a href="/challenges" className="inline-flex items-center gap-2 text-game-muted hover:text-game-text transition-colors mb-6 text-sm">
          ← 返回挑战大厅
        </a>

        {/* Header card */}
        <div className="bg-game-card border border-game-border rounded-2xl p-6 mb-6">
          {/* Badges */}
          <div className="flex flex-wrap gap-2 mb-4">
            <span className={`text-sm px-3 py-1 rounded-full border font-medium ${diffConfig.bgColor} ${diffConfig.borderColor} ${diffConfig.textColor}`}>
              {diffConfig.label}
            </span>
            <span className="text-sm px-3 py-1 rounded-full border border-game-border bg-game-surface text-game-muted">
              {typeConfig.icon} {typeConfig.label}
            </span>
            <span className="text-sm px-3 py-1 rounded-full border border-game-border bg-game-surface text-game-muted">
              {challenge.category}
            </span>
          </div>

          <h1 className="text-2xl font-bold text-game-text mb-3">{challenge.title}</h1>
          <p className="text-game-muted leading-relaxed mb-6">{challenge.description}</p>

          {/* Rewards */}
          <div className="flex flex-wrap gap-4 pb-6 border-b border-game-border">
            <div className="flex items-center gap-2">
              <span className="text-game-gold text-xl">✨</span>
              <div>
                <div className="font-bold text-game-gold">+{challenge.xpReward} XP</div>
                <div className="text-xs text-game-muted">经验值</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-game-purple text-xl">💎</span>
              <div>
                <div className="font-bold text-game-purple-light">+{challenge.pointsReward} 积分</div>
                <div className="text-xs text-game-muted">排行积分</div>
              </div>
            </div>
            {challenge.timeLimit && (
              <div className="flex items-center gap-2">
                <span className="text-xl">⏱️</span>
                <div>
                  <div className="font-bold text-game-text">{challenge.timeLimit} 分钟</div>
                  <div className="text-xs text-game-muted">时间限制</div>
                </div>
              </div>
            )}
            {challenge.streakDays && (
              <div className="flex items-center gap-2">
                <span className="text-xl">🔥</span>
                <div>
                  <div className="font-bold text-orange-400">{challenge.streakDays} 天</div>
                  <div className="text-xs text-game-muted">连续天数</div>
                </div>
              </div>
            )}
          </div>

          {/* Action button */}
          <div className="pt-6">
            <ChallengeActions
              challengeId={challenge.id}
              status={status}
              progress={userChallenge?.progress ?? 0}
              type={challenge.type}
            />
          </div>
        </div>

        {/* Steps */}
        {steps.length > 0 && (
          <div className="bg-game-card border border-game-border rounded-2xl p-6 mb-6">
            <h2 className="text-lg font-bold text-game-text mb-4">📋 任务步骤</h2>
            <ol className="space-y-3">
              {steps.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-game-purple/30 border border-game-purple/50 flex items-center justify-center text-xs font-bold text-game-purple-light shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-game-muted leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Quiz preview */}
        {questions.length > 0 && (
          <div className="bg-game-card border border-game-border rounded-2xl p-6">
            <h2 className="text-lg font-bold text-game-text mb-2">📝 测验预览</h2>
            <p className="text-sm text-game-muted mb-4">共 {questions.length} 道题，接受挑战后开始作答</p>
            <div className="space-y-3">
              {questions.slice(0, 2).map((q, i) => (
                <div key={i} className="p-3 bg-game-surface rounded-lg border border-game-border">
                  <p className="text-sm text-game-text font-medium">
                    Q{i + 1}. {q.q}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-1">
                    {q.options.map((opt, j) => (
                      <span key={j} className="text-xs text-game-muted bg-game-card rounded px-2 py-1">
                        {String.fromCharCode(65 + j)}. {opt}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              {questions.length > 2 && (
                <p className="text-xs text-game-muted text-center">
                  还有 {questions.length - 2} 题...
                </p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
