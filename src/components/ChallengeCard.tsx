"use client";

import Link from "next/link";
import { DIFFICULTY_CONFIG, TYPE_CONFIG } from "@/lib/gameLogic";
import type { ChallengeData } from "@/types";

interface ChallengeCardProps {
  challenge: ChallengeData;
}

const STATUS_CONFIG = {
  NOT_STARTED: { label: "未开始", color: "text-game-muted", bg: "bg-game-border/30" },
  IN_PROGRESS: { label: "进行中", color: "text-game-cyan", bg: "bg-cyan-900/20" },
  COMPLETED: { label: "已完成", color: "text-game-green", bg: "bg-green-900/20" },
  FAILED: { label: "失败", color: "text-game-red", bg: "bg-red-900/20" },
};

export default function ChallengeCard({ challenge }: ChallengeCardProps) {
  const diffConfig = DIFFICULTY_CONFIG[challenge.difficulty as keyof typeof DIFFICULTY_CONFIG];
  const typeConfig = TYPE_CONFIG[challenge.type as keyof typeof TYPE_CONFIG];
  const status = challenge.userStatus ?? "NOT_STARTED";
  const statusConfig = STATUS_CONFIG[status];

  return (
    <Link href={`/challenges/${challenge.id}`}>
      <div
        className={`group relative rounded-xl border bg-game-card p-5 hover:border-game-purple/60 transition-all duration-300 cursor-pointer hover:shadow-glow-purple hover:-translate-y-0.5 ${
          status === "COMPLETED" ? "border-green-800/50" : "border-game-border"
        }`}
      >
        {/* Top row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-xs px-2 py-0.5 rounded-full border font-medium ${diffConfig.bgColor} ${diffConfig.borderColor} ${diffConfig.textColor}`}
            >
              {diffConfig.label}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full border border-game-border bg-game-surface text-game-muted">
              {typeConfig.icon} {typeConfig.label}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full border border-game-border bg-game-surface text-game-muted">
              {challenge.category}
            </span>
          </div>
          {status !== "NOT_STARTED" && (
            <span className={`text-xs px-2 py-0.5 rounded-full ${statusConfig.bg} ${statusConfig.color} font-medium shrink-0`}>
              {statusConfig.label}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-bold text-game-text group-hover:text-game-purple-light transition-colors mb-2 line-clamp-1">
          {challenge.title}
        </h3>

        {/* Description */}
        <p className="text-sm text-game-muted line-clamp-2 mb-4">
          {challenge.description}
        </p>

        {/* Progress bar (if in progress) */}
        {status === "IN_PROGRESS" && (
          <div className="mb-3">
            <div className="h-1.5 bg-game-border rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 rounded-full transition-all"
                style={{ width: `${challenge.userProgress ?? 0}%` }}
              />
            </div>
          </div>
        )}

        {/* Rewards */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs">
            <span className="text-game-gold font-semibold">
              +{challenge.xpReward} XP
            </span>
            <span className="text-game-purple font-semibold">
              +{challenge.pointsReward} 积分
            </span>
          </div>
          {challenge.timeLimit && (
            <span className="text-xs text-game-muted">
              ⏱️ {challenge.timeLimit}分钟
            </span>
          )}
          {challenge.streakDays && (
            <span className="text-xs text-game-muted">
              🔥 {challenge.streakDays}天
            </span>
          )}
        </div>

        {/* Completed overlay */}
        {status === "COMPLETED" && (
          <div className="absolute top-3 right-3">
            <span className="text-xl">✅</span>
          </div>
        )}
      </div>
    </Link>
  );
}
