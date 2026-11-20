import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding SQLite database...");

  // 1. Create Achievements
  const achievements = [
    { code: "FIRST_BLOOD", name: "First Blood", description: "Solve your first competitive problem", icon: "⚔️", xpReward: 100 },
    { code: "ALGO_APPRENTICE", name: "Algorithm Apprentice", description: "Solve 10 problems", icon: "📚", xpReward: 250 },
    { code: "BATTLE_CHAMPION", name: "Battle Champion", description: "Win 5 1v1 coding battles", icon: "👑", xpReward: 500 },
    { code: "STREAK_7", name: "7-Day Streak", description: "Maintain a daily coding streak for 7 consecutive days", icon: "🔥", xpReward: 350 },
    { code: "PAIR_PRO", name: "Pair Programming Pro", description: "Complete 3 collaborative pair programming sessions", icon: "🤝", xpReward: 300 },
  ];

  for (const ach of achievements) {
    await prisma.achievement.upsert({
      where: { code: ach.code },
      update: {},
      create: ach,
    });
  }

  // 2. Create Demo User & Profile
  const passwordHash = await bcrypt.hash("password123", 10);
  const demoUser = await prisma.user.upsert({
    where: { email: "alex@nexus.dev" },
    update: {},
    create: {
      email: "alex@nexus.dev",
      username: "alex_coder",
      passwordHash,
      role: "USER",
      profile: {
        create: {
          bio: "Full-Stack Dev & Competitive Programmer. Building real-time systems.",
          country: "United States",
          languages: "TypeScript,Python,C++",
          currentRank: "DIAMOND",
          rating: 1850,
          xp: 4250,
          battlesPlayed: 34,
          battlesWon: 24,
          currentStreak: 5,
          longestStreak: 14,
          easySolved: 18,
          mediumSolved: 12,
          hardSolved: 4,
        },
      },
    },
  });

  console.log("Demo user created:", demoUser.username);

  // 2b. Create Permanent Master Accounts (Student & Recruiter)
  const masterPasswordHash = await bcrypt.hash("Password123!", 10);
  const masterStudent = await prisma.user.upsert({
    where: { email: "student@codequest.dev" },
    update: {
      passwordHash: masterPasswordHash,
      role: "USER",
    },
    create: {
      email: "student@codequest.dev",
      username: "master_student",
      displayName: "Master Student",
      passwordHash: masterPasswordHash,
      role: "USER",
      profile: {
        create: {
          displayName: "Master Student",
          bio: "CodeQuest Master Student & Competitive Programmer.",
          country: "India",
          languages: "JavaScript,Python,C++,Java",
          currentRank: "DIAMOND",
          rating: 1950,
          xp: 8500,
          battlesPlayed: 45,
          battlesWon: 38,
          currentStreak: 12,
          longestStreak: 24,
          easySolved: 35,
          mediumSolved: 25,
          hardSolved: 10,
          college: "National Institute of Technology",
          gradYear: 2025,
        },
      },
    },
  });

  const masterRecruiter = await prisma.user.upsert({
    where: { email: "recruiter@codequest.dev" },
    update: {
      passwordHash: masterPasswordHash,
      role: "COMPANY",
    },
    create: {
      email: "recruiter@codequest.dev",
      username: "master_recruiter",
      displayName: "Master Recruiter",
      passwordHash: masterPasswordHash,
      role: "COMPANY",
      profile: {
        create: {
          displayName: "Master Recruiter",
          bio: "CodeQuest Enterprise Hiring Partner & Talent Lead.",
          country: "India",
          currentRank: "DIAMOND",
          rating: 1900,
        },
      },
      company: {
        create: {
          name: "CodeQuest Talent Labs",
          slug: "codequest-talent-labs",
          website: "https://talent.codequest.dev",
          industry: "Technology & Software",
          companySize: "250-500",
          planTier: "ENTERPRISE",
          challengeCredits: 999,
          isVerified: true,
        },
      },
    },
  });
  console.log("Master accounts seeded:", masterStudent.username, masterRecruiter.username);

  // 3. Create Starter Competitive Problems
  const problems = [
    {
      title: "Two Sum",
      slug: "two-sum",
      difficulty: "EASY",
      category: "Arrays & Hashing",
      acceptanceRate: 49.2,
      description: `Given an array of integers \`nums\` and an integer \`target\`, return *indices of the two numbers such that they add up to \`target\`*.

You may assume that each input would have ***exactly one solution***, and you may not use the *same* element twice.

You can return the answer in any order.

### Example 1:
\`\`\`
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].
\`\`\`

### Example 2:
\`\`\`
Input: nums = [3,2,4], target = 6
Output: [1,2]
\`\`\`

### Constraints:
* \`2 <= nums.length <= 10^4\`
* \`-10^9 <= nums[i] <= 10^9\`
* \`-10^9 <= target <= 10^9\`
* **Only one valid answer exists.**`,
      hints: JSON.stringify([
        "A really brute force way would be to search for all possible pairs of numbers but that would be O(N^2).",
        "Can we use a HashMap to store the complement (target - nums[i]) as we iterate through the array?",
      ]),
      solutionExplanation: "Using a Hash Map allows us to look up array complements in O(1) time complexity, reducing overall runtime to O(N).",
      starterCode: JSON.stringify({
        javascript: `function twoSum(nums, target) {\n    // Write your solution here\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const diff = target - nums[i];\n        if (map.has(diff)) return [map.get(diff), i];\n        map.set(nums[i], i);\n    }\n    return [];\n}`,
        python: `def two_sum(nums: list[int], target: int) -> list[int]:\n    # Write your solution here\n    seen = {}\n    for i, num in enumerate(nums):\n        diff = target - num\n        if diff in seen:\n            return [seen[diff], i]\n        seen[num] = i\n    return []`,
        cpp: `#include <vector>\n#include <unordered_map>\n\nstd::vector<int> twoSum(std::vector<int>& nums, int target) {\n    std::unordered_map<int, int> seen;\n    for (int i = 0; i < nums.size(); i++) {\n        int diff = target - nums[i];\n        if (seen.find(diff) != seen.end()) return {seen[diff], i};\n        seen[nums[i]] = i;\n    }\n    return {};\n}`,
        java: `import java.util.HashMap;\n\npublic class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        HashMap<Integer, Integer> map = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int diff = target - nums[i];\n            if (map.containsKey(diff)) {\n                return new int[] { map.get(diff), i };\n            }\n            map.put(nums[i], i);\n        }\n        return new int[]{};\n    }\n}`,
        go: `package main\n\nfunc twoSum(nums []int, target int) []int {\n    seen := make(map[int]int)\n    for i, num := range nums {\n        diff := target - num\n        if idx, ok := seen[diff]; ok {\n            return []int{idx, i}\n        }\n        seen[num] = i\n    }\n    return []int{}\n}`,
      }),
      testCases: [
        { input: "[2,7,11,15]\n9", expectedOutput: "[0,1]", isHidden: false, explanation: "2 + 7 = 9" },
        { input: "[3,2,4]\n6", expectedOutput: "[1,2]", isHidden: false, explanation: "2 + 4 = 6" },
        { input: "[3,3]\n6", expectedOutput: "[0,1]", isHidden: true, explanation: "Duplicate numbers" },
      ],
    },
    {
      title: "Valid Anagram",
      slug: "valid-anagram",
      difficulty: "EASY",
      category: "Strings",
      acceptanceRate: 63.4,
      description: `Given two strings \`s\` and \`t\`, return \`true\` *if \`t\` is an anagram of \`s\`, and \`false\` otherwise*.

An **Anagram** is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.

### Example 1:
\`\`\`
Input: s = "anagram", t = "nagaram"
Output: true
\`\`\`

### Example 2:
\`\`\`
Input: s = "rat", t = "car"
Output: false
\`\`\``,
      hints: JSON.stringify(["What if we count the frequency of each character in both strings?"]),
      solutionExplanation: "Compare character frequency arrays or hash maps. Time complexity O(N), space complexity O(1) for fixed alphabet.",
      starterCode: JSON.stringify({
        javascript: `function isAnagram(s, t) {\n    if (s.length !== t.length) return false;\n    const count = {};\n    for (let char of s) count[char] = (count[char] || 0) + 1;\n    for (let char of t) {\n        if (!count[char]) return false;\n        count[char]--;\n    }\n    return true;\n}`,
        python: `def is_anagram(s: str, t: str) -> bool:\n    if len(s) != len(t): return False\n    from collections import Counter\n    return Counter(s) == Counter(t)`,
      }),
      testCases: [
        { input: '"anagram"\n"nagaram"', expectedOutput: "true", isHidden: false },
        { input: '"rat"\n"car"', expectedOutput: "false", isHidden: false },
      ],
    },
    {
      title: "Longest Substring Without Repeating Characters",
      slug: "longest-substring-without-repeating-characters",
      difficulty: "MEDIUM",
      category: "Sliding Window",
      acceptanceRate: 34.5,
      description: `Given a string \`s\`, find the length of the **longest substring** without repeating characters.

### Example 1:
\`\`\`
Input: s = "abcabcbb"
Output: 3
Explanation: The answer is "abc", with the length of 3.
\`\`\`

### Example 2:
\`\`\`
Input: s = "bbbbb"
Output: 1
Explanation: The answer is "b", with the length of 1.
\`\`\``,
      hints: JSON.stringify(["Use a sliding window algorithm with two pointers."]),
      solutionExplanation: "Maintain a sliding window [left, right] and a set of unique characters. Shrink from left whenever a duplicate is found.",
      starterCode: JSON.stringify({
        javascript: `function lengthOfLongestSubstring(s) {\n    let left = 0, maxLen = 0;\n    const set = new Set();\n    for (let right = 0; right < s.length; right++) {\n        while (set.has(s[right])) {\n            set.delete(s[left]);\n            left++;\n        }\n        set.add(s[right]);\n        maxLen = Math.max(maxLen, right - left + 1);\n    }\n    return maxLen;\n}`,
        python: `def lengthOfLongestSubstring(s: str) -> int:\n    char_set = set()\n    left = max_len = 0\n    for right in range(len(s)):\n        while s[right] in char_set:\n            char_set.remove(s[left])\n            left += 1\n        char_set.add(s[right])\n        max_len = max(max_len, right - left + 1)\n    return max_len`,
      }),
      testCases: [
        { input: '"abcabcbb"', expectedOutput: "3", isHidden: false },
        { input: '"bbbbb"', expectedOutput: "1", isHidden: false },
        { input: '"pwwkew"', expectedOutput: "3", isHidden: false },
      ],
    },
    {
      title: "Binary Search",
      slug: "binary-search",
      difficulty: "EASY",
      category: "Algorithms",
      acceptanceRate: 56.8,
      description: `Given an array of integers \`nums\` which is sorted in ascending order, and an integer \`target\`, write a function to search \`target\` in \`nums\`. If \`target\` exists, then return its index. Otherwise, return \`-1\`.

You must write an algorithm with \`O(log n)\` runtime complexity.`,
      hints: JSON.stringify(["Calculate mid = left + (right - left) // 2 to avoid integer overflow."]),
      solutionExplanation: "Standard divide-and-conquer binary search on sorted array.",
      starterCode: JSON.stringify({
        javascript: `function search(nums, target) {\n    let left = 0, right = nums.length - 1;\n    while (left <= right) {\n        let mid = Math.floor(left + (right - left) / 2);\n        if (nums[mid] === target) return mid;\n        if (nums[mid] < target) left = mid + 1;\n        else right = mid - 1;\n    }\n    return -1;\n}`,
        python: `def search(nums: list[int], target: int) -> int:\n    left, right = 0, len(nums) - 1\n    while left <= right:\n        mid = (left + right) // 2\n        if nums[mid] == target: return mid\n        elif nums[mid] < target: left = mid + 1\n        else: right = mid - 1\n    return -1`,
      }),
      testCases: [
        { input: "[-1,0,3,5,9,12]\n9", expectedOutput: "4", isHidden: false },
        { input: "[-1,0,3,5,9,12]\n2", expectedOutput: "-1", isHidden: false },
      ],
    },
  ];

  for (const prob of problems) {
    const { testCases, ...probData } = prob;
    const createdProblem = await prisma.problem.upsert({
      where: { slug: probData.slug },
      update: {},
      create: {
        ...probData,
        testCases: {
          create: testCases,
        },
      },
    });
    console.log("Problem created:", createdProblem.title);
  }

  // 4. Create Demo Recruiter Companies & Challenges
  const finscaleRecruiter = await prisma.user.upsert({
    where: { email: "recruiter@finscale.io" },
    update: {},
    create: {
      email: "recruiter@finscale.io",
      username: "sarah_finscale",
      passwordHash,
      role: "COMPANY",
      profile: {
        create: {
          bio: "FinScale Talent Acquisition & Engineering Team on CodeQuest.",
          currentRank: "SILVER",
          rating: 1450,
        },
      },
      company: {
        create: {
          name: "FinScale Global",
          slug: "finscale-global",
          website: "https://finscale.io",
          industry: "Fintech",
          companySize: "51-200",
          planTier: "PRO",
          challengeCredits: 3,
          isVerified: true,
        },
      },
    },
    include: { company: true },
  });

  const novatechRecruiter = await prisma.user.upsert({
    where: { email: "recruiter@novatech.io" },
    update: {},
    create: {
      email: "recruiter@novatech.io",
      username: "david_novatech",
      passwordHash,
      role: "COMPANY",
      profile: {
        create: {
          bio: "NovaTech AI Engineering Team on CodeQuest.",
          currentRank: "GOLD",
          rating: 1680,
        },
      },
      company: {
        create: {
          name: "NovaTech AI",
          slug: "novatech-ai",
          website: "https://novatech.ai",
          industry: "Artificial Intelligence",
          companySize: "201-500",
          planTier: "PRO",
          challengeCredits: 5,
          isVerified: true,
        },
      },
    },
    include: { company: true },
  });

  const acmeRecruiter = await prisma.user.upsert({
    where: { email: "recruiter@acmecloud.io" },
    update: {},
    create: {
      email: "recruiter@acmecloud.io",
      username: "marcus_acme",
      passwordHash,
      role: "COMPANY",
      profile: {
        create: {
          bio: "Acme Cloud Infrastructure Platform Architecture on CodeQuest.",
          currentRank: "DIAMOND",
          rating: 1950,
        },
      },
      company: {
        create: {
          name: "Acme Cloud Technologies",
          slug: "acme-cloud",
          website: "https://acmecloud.io",
          industry: "Cloud Infrastructure",
          companySize: "500+",
          planTier: "ENTERPRISE",
          challengeCredits: 10,
          isVerified: true,
        },
      },
    },
    include: { company: true },
  });

  const allProblems = await prisma.problem.findMany({ select: { id: true } });
  const problemIds = allProblems.map((p) => p.id);

  if (finscaleRecruiter.company) {
    await prisma.companyChallenge.upsert({
      where: { slug: "finscale-high-frequency-systems-2026" },
      update: {},
      create: {
        companyId: finscaleRecruiter.company.id,
        title: "FinScale Distributed Ledger & Core Algorithms Hackathon",
        slug: "finscale-high-frequency-systems-2026",
        description:
          "Join FinScale's high-frequency trading & distributed ledger core team. Test your algorithmic complexity, cache locality, and graph optimizations against live edge-case test suites.",
        jobRole: "Senior Systems Engineer (Distributed Infra)",
        salaryRange: "₹25,00,000 - ₹38,00,000 + Equity",
        location: "Remote (Global)",
        minRatingRequired: 1450,
        durationMinutes: 90,
        prizePool: "₹1,50,000 Cash Bounty + Guaranteed Onsite Interview",
        problemIds: JSON.stringify(problemIds.slice(0, 2)),
        status: "ACTIVE",
      },
    });
  }

  if (novatechRecruiter.company) {
    await prisma.companyChallenge.upsert({
      where: { slug: "novatech-algorithms-fellowship" },
      update: {},
      create: {
        companyId: novatechRecruiter.company.id,
        title: "NovaTech AI Backend Scale & Graph Optimization Challenge",
        slug: "novatech-algorithms-fellowship",
        description:
          "Open challenge for software engineers who excel at dynamic programming and tree traversals. Top 15% scorers will receive direct fast-track vouchers to our principal engineering panel.",
        jobRole: "Software Engineer II - Backend",
        salaryRange: "₹18,00,000 - ₹25,00,000",
        location: "Hybrid / New York",
        minRatingRequired: 1200,
        durationMinutes: 60,
        prizePool: "Fast-Track Interview Pass + ₹50,000 Welcome Gift",
        problemIds: JSON.stringify(problemIds.slice(0, 1)),
        status: "ACTIVE",
      },
    });
  }

  if (acmeRecruiter.company) {
    await prisma.companyChallenge.upsert({
      where: { slug: "acme-cloud-elite-diamond-track" },
      update: {},
      create: {
        companyId: acmeRecruiter.company.id,
        title: "Acme Cloud Infrastructure Elite Diamond Track",
        slug: "acme-cloud-elite-diamond-track",
        description:
          "Restricted to Gold and Diamond ranked competitors. Focus on concurrent pipeline simulation, memory bounds, and extreme throughput requirements.",
        jobRole: "Staff Infrastructure Architect",
        salaryRange: "₹35,00,000 - ₹50,00,000",
        location: "Remote (US / EU)",
        minRatingRequired: 1650,
        durationMinutes: 120,
        prizePool: "₹3,00,000 Signing Grant + Direct Offer Round",
        problemIds: JSON.stringify(problemIds),
        status: "ACTIVE",
      },
    });
  }
    const finscaleChallenge = await prisma.companyChallenge.findUnique({
      where: { slug: "finscale-high-frequency-systems-2026" },
    });

    if (finscaleChallenge && demoUser) {
      await prisma.challengeParticipant.upsert({
        where: {
          challengeId_userId: {
            challengeId: finscaleChallenge.id,
            userId: demoUser.id,
          },
        },
        update: {},
        create: {
          challengeId: finscaleChallenge.id,
          userId: demoUser.id,
          score: 85,
          problemsSolved: 1,
          status: "REGISTERED",
        },
      });
    }
  }

  console.log("Seeding complete with B2B Company Challenges & Demo Participant!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
