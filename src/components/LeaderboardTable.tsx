"use client";

import Link from "next/link";
import { getLevelByNumber } from "@/lib/gameLogic";
import type { LeaderboardEntry } from "@/types";

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
}

const RANK_STYLES: Record<number, { bg: string; text: string; icon: string }> = {
  1: { bg: "bg-yellow-900/30 border-yellow-600/50", text: "text-yellow-400", icon: "🥇" },
  2: { bg: "bg-gray-700/30 border-gray-500/50", text: "text-gray-300", icon: "🥈" },
  3: { bg: "bg-orange-900/30 border-orange-700/50", text: "text-orange-400", icon: "🥉" },
};

export default function LeaderboardTable({ entries, currentUserId }: LeaderboardTableProps) {
  return (
    <div className="space-y-2">
      {entries.map((entry) => {
        const levelData = getLevelByNumber(entry.level);
        const rankStyle = RANK_STYLES[entry.rank];
        const isCurrentUser = entry.id === currentUserId;

        return (
          <Link key={entry.id} href={`/profile/${entry.id}`}>
            <div
              className={`flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 hover:border-game-purple/50 hover:shadow-glow-purple cursor-pointer ${
                rankStyle
                  ? `${rankStyle.bg}`
                  : isCurrentUser
                  ? "bg-game-purple/10 border-game-purple/40"
                  : "bg-game-card border-game-border"
              }`}
            >
              {/* Rank */}
              <div className="w-10 text-center shrink-0">
                {rankStyle ? (
                  <span className="text-2xl">{rankStyle.icon}</span>
                ) : (
                  <span className={`text-lg font-bold ${isCurrentUser ? "text-game-purple-light" : "text-game-muted"}`}>
                    #{entry.rank}
                  </span>
                )}
              </div>

              {/* Avatar */}
              <div className="w-10 h-10 rounded-full bg-game-border flex items-center justify-center text-lg shrink-0 font-bold text-game-text">
                {entry.name?.[0]?.toUpperCase() ?? "?"}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`font-semibold truncate ${isCurrentUser ? "text-game-purple-light" : "text-game-text"}`}>
                    {entry.name ?? "未知玩家"}
                  </span>
                  {isCurrentUser && (
                    <span className="text-xs bg-game-purple/30 text-game-purple-light px-1.5 py-0.5 rounded shrink-0">
                      你
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-game-muted mt-0.5">
                  <span style={{ color: levelData.color }}>
                    {levelData.icon} {levelData.name}
                  </span>
                  <span>·</span>
                  <span>🔥 {entry.streak}天连续</span>
                  {entry.completedChallenges !== undefined && (
                    <>
                      <span>·</span>
                      <span>⚔️ {entry.completedChallenges} 挑战</span>
                    </>
                  )}
                </div>
              </div>

              {/* Points */}
              <div className="text-right shrink-0">
                <div className="font-bold text-game-gold">
                  {entry.points.toLocaleString()}
                </div>
                <div className="text-xs text-game-muted">积分</div>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
