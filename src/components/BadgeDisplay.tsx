import { RARITY_CONFIG } from "@/lib/gameLogic";
import type { BadgeData } from "@/types";

interface BadgeDisplayProps {
  badge: BadgeData;
  earned?: boolean;
}

export function BadgeItem({ badge, earned = true }: BadgeDisplayProps) {
  const rarityConfig = RARITY_CONFIG[badge.rarity as keyof typeof RARITY_CONFIG];

  return (
    <div
      className={`relative group flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all duration-200 ${
        earned
          ? `bg-game-card border-game-border hover:border-opacity-80 ${rarityConfig.glow}`
          : "bg-game-surface border-game-border opacity-40 grayscale"
      }`}
      style={earned ? { borderColor: `${rarityConfig.color}40` } : {}}
    >
      <span className="text-3xl">{badge.icon}</span>
      <span
        className="text-xs font-semibold text-center leading-tight"
        style={{ color: earned ? rarityConfig.color : "#8888aa" }}
      >
        {badge.name}
      </span>
      <span className="text-xs text-game-muted text-center leading-tight hidden group-hover:block absolute -bottom-8 left-1/2 -translate-x-1/2 bg-game-surface border border-game-border rounded px-2 py-1 whitespace-nowrap z-10">
        {badge.description}
      </span>
    </div>
  );
}

interface BadgeGridProps {
  badges: BadgeData[];
  title?: string;
}

export function BadgeGrid({ badges, title }: BadgeGridProps) {
  return (
    <div>
      {title && (
        <h3 className="font-semibold text-game-text mb-3">{title}</h3>
      )}
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
        {badges.map((badge) => (
          <BadgeItem key={badge.id} badge={badge} />
        ))}
      </div>
    </div>
  );
}
