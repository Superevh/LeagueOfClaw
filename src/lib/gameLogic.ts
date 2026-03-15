export const LEVELS = [
  { level: 1, name: "新手爪", minXP: 0, maxXP: 200, color: "#8888aa", icon: "🐾" },
  { level: 2, name: "青铜爪", minXP: 200, maxXP: 600, color: "#cd7f32", icon: "🥉" },
  { level: 3, name: "白银爪", minXP: 600, maxXP: 1500, color: "#c0c0c0", icon: "🥈" },
  { level: 4, name: "黄金爪", minXP: 1500, maxXP: 3000, color: "#f39c12", icon: "🥇" },
  { level: 5, name: "铂金爪", minXP: 3000, maxXP: 6000, color: "#00d4ff", icon: "💎" },
  { level: 6, name: "钻石爪", minXP: 6000, maxXP: 10000, color: "#9b59b6", icon: "💠" },
  { level: 7, name: "王者爪", minXP: 10000, maxXP: Infinity, color: "#f39c12", icon: "👑" },
] as const;

export const DIFFICULTY_CONFIG = {
  NORMAL: { label: "普通", color: "#2ecc71", bgColor: "bg-green-900/30", borderColor: "border-green-700", textColor: "text-green-400" },
  ELITE: { label: "精英", color: "#f39c12", bgColor: "bg-yellow-900/30", borderColor: "border-yellow-700", textColor: "text-yellow-400" },
  LEGENDARY: { label: "传说", color: "#9b59b6", bgColor: "bg-purple-900/30", borderColor: "border-purple-700", textColor: "text-purple-400" },
} as const;

export const TYPE_CONFIG = {
  CONFIG: { label: "配置", icon: "⚙️" },
  QUIZ: { label: "测验", icon: "📝" },
  STREAK: { label: "连续", icon: "🔥" },
  TIMED: { label: "限时", icon: "⏱️" },
} as const;

export const RARITY_CONFIG = {
  COMMON: { label: "普通", color: "#8888aa", glow: "" },
  RARE: { label: "稀有", color: "#3498db", glow: "shadow-[0_0_12px_rgba(52,152,219,0.5)]" },
  EPIC: { label: "史诗", color: "#9b59b6", glow: "shadow-[0_0_12px_rgba(155,89,182,0.5)]" },
  LEGENDARY: { label: "传说", color: "#f39c12", glow: "shadow-[0_0_16px_rgba(243,156,18,0.6)]" },
} as const;

export function getLevelInfo(xp: number) {
  const levelData = LEVELS.find((l) => xp >= l.minXP && xp < l.maxXP) ?? LEVELS[LEVELS.length - 1];
  const nextLevel = LEVELS.find((l) => l.level === levelData.level + 1);
  const progress = nextLevel
    ? ((xp - levelData.minXP) / (nextLevel.minXP - levelData.minXP)) * 100
    : 100;
  return { ...levelData, nextLevel, progress: Math.min(100, Math.round(progress)) };
}

export function getLevelByNumber(level: number) {
  return LEVELS.find((l) => l.level === level) ?? LEVELS[0];
}
