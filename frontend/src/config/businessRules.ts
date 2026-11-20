// CodeQuest Business Rules & System Constants
// Single Source of Truth for Rating Tiers, Progression, XP, and B2B Challenge Credits

export interface RatingTierInfo {
  label: string;
  minRating: number;
  maxRating?: number;
  color: string;
  badge: string;
  percentile?: string;
}

export const BUSINESS_RULES = {
  // Developer Rating & Progression
  STARTING_RATING: 1000,
  ELO_K_FACTOR: 32,
  ELO_MATCHMAKING_WINDOW: 350, // +/- Elo search expansion
  ELO_WINDOW: 350,
  BATTLE_DURATION_SECONDS: 900, // 15 minutes

  // Rating Tiers (New users begin in Bronze at 1000 Elo)
  RATING_TIERS: {
    BRONZE: { label: "Bronze", minRating: 0, maxRating: 1199, color: "#9EABC0", badge: "🥉", percentile: "75%" },
    SILVER: { label: "Silver", minRating: 1200, maxRating: 1449, color: "#C4CFDD", badge: "🥈", percentile: "40%" },
    GOLD: { label: "Gold", minRating: 1450, maxRating: 1649, color: "#FBBF24", badge: "🥇", percentile: "15%" },
    PLATINUM: { label: "Platinum", minRating: 1650, maxRating: 1849, color: "#00C8E5", badge: "💠", percentile: "5%" },
    DIAMOND: { label: "Diamond", minRating: 1850, maxRating: 2199, color: "#38BDF8", badge: "💎", percentile: "1%" },
    APEX: { label: "Apex", minRating: 2200, color: "#C084FC", badge: "👑", percentile: "0.1%" },
  } as Record<string, RatingTierInfo>,

  // 1v1 Battle Rewards
  WINNER_XP: 150,
  PARTICIPATION_XP: 25,

  // Problem Solving Rewards (XP only - solving practice problems NEVER mutates rating!)
  XP_PER_PROBLEM: {
    EASY: 25,
    MEDIUM: 50,
    HARD: 100,
  } as const,

  // Company Challenges & B2B Billing
  INITIAL_COMPANY_CREDITS: 3,
  TIER_CREDIT_PACKS: {
    SPRINT: { price: 11999, priceInCents: 1199900, priceInPaise: 1199900, currency: "INR", symbol: "₹", credits: 1, name: "CodeQuest Single Sprint Challenge" },
    PRO: { price: 39999, priceInCents: 3999900, priceInPaise: 3999900, currency: "INR", symbol: "₹", credits: 5, name: "CodeQuest Pro Hiring Hackathon" },
    ENTERPRISE: { price: 99999, priceInCents: 9999900, priceInPaise: 9999900, currency: "INR", symbol: "₹", credits: 15, name: "CodeQuest Enterprise Talent Arena" },
  } as const,

  // Execution Limits
  EXECUTION_TIMEOUT_MS: 2000,
  MEMORY_LIMIT_MB: 256,
} as const;

export function getTierForRating(rating: number): {
  key: string;
  name: string;
  label: string;
  color: string;
  badge: string;
  percentile: string;
  tier: RatingTierInfo;
} {
  let tierInfo: RatingTierInfo;
  let key: string;
  if (rating >= BUSINESS_RULES.RATING_TIERS.APEX.minRating) {
    key = "APEX";
    tierInfo = BUSINESS_RULES.RATING_TIERS.APEX;
  } else if (rating >= BUSINESS_RULES.RATING_TIERS.DIAMOND.minRating) {
    key = "DIAMOND";
    tierInfo = BUSINESS_RULES.RATING_TIERS.DIAMOND;
  } else if (rating >= BUSINESS_RULES.RATING_TIERS.PLATINUM.minRating) {
    key = "PLATINUM";
    tierInfo = BUSINESS_RULES.RATING_TIERS.PLATINUM;
  } else if (rating >= BUSINESS_RULES.RATING_TIERS.GOLD.minRating) {
    key = "GOLD";
    tierInfo = BUSINESS_RULES.RATING_TIERS.GOLD;
  } else if (rating >= BUSINESS_RULES.RATING_TIERS.SILVER.minRating) {
    key = "SILVER";
    tierInfo = BUSINESS_RULES.RATING_TIERS.SILVER;
  } else {
    key = "BRONZE";
    tierInfo = BUSINESS_RULES.RATING_TIERS.BRONZE;
  }
  return {
    key,
    name: tierInfo.label,
    label: tierInfo.label,
    color: tierInfo.color,
    badge: tierInfo.badge,
    percentile: tierInfo.percentile || "50%",
    tier: tierInfo,
  };
}

export function calculateElo(
  ratingA: number,
  ratingB: number,
  aWon: boolean,
  kFactor: number = BUSINESS_RULES.ELO_K_FACTOR
): {
  deltaA: number;
  deltaB: number;
  newRatingA: number;
  newRatingB: number;
  player1Change: number;
  player2Change: number;
} {
  const expectedA = 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
  const expectedB = 1 / (1 + Math.pow(10, (ratingA - ratingB) / 400));

  const actualA = aWon ? 1 : 0;
  const actualB = aWon ? 0 : 1;

  const deltaA = Math.round(kFactor * (actualA - expectedA));
  const deltaB = Math.round(kFactor * (actualB - expectedB));

  const newRatingA = Math.max(100, ratingA + deltaA);
  const newRatingB = Math.max(100, ratingB + deltaB);

  return {
    deltaA,
    deltaB,
    newRatingA,
    newRatingB,
    player1Change: deltaA,
    player2Change: deltaB,
  };
}
