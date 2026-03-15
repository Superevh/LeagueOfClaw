export type Difficulty = "NORMAL" | "ELITE" | "LEGENDARY";
export type ChallengeType = "CONFIG" | "QUIZ" | "STREAK" | "TIMED";
export type ChallengeStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
export type Rarity = "COMMON" | "RARE" | "EPIC" | "LEGENDARY";

export interface UserPublic {
  id: string;
  name: string | null;
  image: string | null;
  points: number;
  level: number;
  xp: number;
  streak: number;
  bio: string | null;
  createdAt: string;
  _count?: {
    challenges: number;
    badges: number;
  };
  badges?: BadgeData[];
  completedChallenges?: number;
}

export interface ChallengeData {
  id: string;
  title: string;
  description: string;
  type: ChallengeType;
  difficulty: Difficulty;
  xpReward: number;
  pointsReward: number;
  category: string;
  timeLimit?: number | null;
  streakDays?: number | null;
  steps?: string | null;
  questions?: string | null;
  isActive: boolean;
  userStatus?: ChallengeStatus;
  userProgress?: number;
}

export interface BadgeData {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: Rarity;
  earnedAt?: string;
}

export interface LeaderboardEntry extends UserPublic {
  rank: number;
}
