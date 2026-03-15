"use client";

import { getLevelInfo } from "@/lib/gameLogic";

interface XPBarProps {
  xp: number;
  compact?: boolean;
}

export default function XPBar({ xp, compact = false }: XPBarProps) {
  const levelInfo = getLevelInfo(xp);

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-game-muted">
          {levelInfo.name}
        </span>
        <div className="flex-1 h-1.5 bg-game-border rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${levelInfo.progress}%`,
              background: `linear-gradient(90deg, ${levelInfo.color}88, ${levelInfo.color})`,
            }}
          />
        </div>
        <span className="text-xs text-game-muted">{levelInfo.progress}%</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-sm">
        <span className="font-semibold" style={{ color: levelInfo.color }}>
          {levelInfo.icon} {levelInfo.name}
        </span>
        <span className="text-game-muted text-xs">
          {xp.toLocaleString()} XP
          {levelInfo.nextLevel && ` / ${levelInfo.nextLevel.minXP.toLocaleString()} XP`}
        </span>
      </div>
      <div className="h-3 bg-game-border rounded-full overflow-hidden relative">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out relative"
          style={{
            width: `${levelInfo.progress}%`,
            background: `linear-gradient(90deg, ${levelInfo.color}66, ${levelInfo.color})`,
            boxShadow: `0 0 8px ${levelInfo.color}88`,
          }}
        >
          <div className="absolute inset-0 bg-white/10 animate-pulse rounded-full" />
        </div>
      </div>
      <div className="flex justify-between text-xs text-game-muted">
        <span>Lv.{levelInfo.level}</span>
        {levelInfo.nextLevel && <span>距 Lv.{levelInfo.nextLevel.level} 还差 {(levelInfo.nextLevel.minXP - xp).toLocaleString()} XP</span>}
      </div>
    </div>
  );
}
