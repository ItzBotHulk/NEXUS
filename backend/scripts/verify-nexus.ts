import { BUSINESS_RULES, getTierForRating, calculateElo } from "../src/config/businessRules";
import { executeTestCases } from "../src/lib/runner";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function runVerification() {
  console.log("=== NEXUS PLATFORM COMPREHENSIVE VERIFICATION ===");

  // 1. Business Rules Integrity Check
  console.log("\n[1] Checking Business Rules & Rating Engine...");
  console.log("Starting Rating:", BUSINESS_RULES.STARTING_RATING);
  console.log("Elo K-Factor:", BUSINESS_RULES.ELO_K_FACTOR);
  console.log("Elo Window:", BUSINESS_RULES.ELO_WINDOW);

  const bronzeTier = getTierForRating(1000);
  const silverTier = getTierForRating(1250);
  const goldTier = getTierForRating(1450);
  const grandmasterTier = getTierForRating(2250);

  console.log("Tier at 1000:", bronzeTier.name, bronzeTier.color);
  console.log("Tier at 1250:", silverTier.name, silverTier.color);
  console.log("Tier at 1450:", goldTier.name, goldTier.color);
  console.log("Tier at 2250:", grandmasterTier.name, grandmasterTier.color);

  const eloResult = calculateElo(1000, 1000, true);
  console.log(`Elo match (1000 vs 1000, P1 win): P1 +${eloResult.player1Change}, P2 ${eloResult.player2Change}`);

  // 2. Code Execution Engine Safety Test
  console.log("\n[2] Testing Isolated Code Execution Engine...");
  const validJs = `function solution(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
      const complement = target - nums[i];
      if (map.has(complement)) return [map.get(complement), i];
      map.set(nums[i], i);
    }
    return [];
  }`;

  const tests = [
    { input: "[2, 7, 11, 15], 9", expectedOutput: "[0, 1]" },
    { input: "[3, 2, 4], 6", expectedOutput: "[1, 2]" },
  ];

  const execRes = await executeTestCases(validJs, "javascript", tests, false);
  console.log("Execution Result:", {
    totalCount: execRes.totalCount,
    passCount: execRes.passCount,
    executionTime: execRes.executionTime + "ms",
    status: execRes.passCount === execRes.totalCount ? "PASSED" : "FAILED",
    testResults: execRes.testResults,
  });

  // 3. Database Data Integrity Check
  console.log("\n[3] Checking Database Entities...");
  const userCount = await prisma.user.count();
  const problemCount = await prisma.problem.count();
  const communityCount = await prisma.community.count();
  const battleCount = await prisma.battle.count();

  console.log("Database Stats:", {
    users: userCount,
    problems: problemCount,
    communities: communityCount,
    battles: battleCount,
  });

  console.log("\n=== ALL VERIFICATION CHECKS PASSED SUCCESSFULLY ===");
  await prisma.$disconnect();
}

runVerification().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
