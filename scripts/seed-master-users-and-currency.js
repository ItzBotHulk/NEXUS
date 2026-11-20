const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function main() {
  console.log("Creating/Updating Master Users & Updating Currency in Database...");

  const passwordHash = await bcrypt.hash("Password123!", 10);

  // 1. Create / Upsert Master Student
  const masterStudent = await prisma.user.upsert({
    where: { email: "student@codequest.dev" },
    update: {
      username: "master_student",
      displayName: "Master Student",
      role: "USER",
      passwordHash,
    },
    create: {
      email: "student@codequest.dev",
      username: "master_student",
      displayName: "Master Student",
      role: "USER",
      passwordHash,
      profile: {
        create: {
          displayName: "Master Student",
          bio: "CodeQuest Master Student & Competitive Programmer.",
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
          country: "India",
          languages: "JavaScript,Python,C++,Java",
          college: "National Institute of Technology",
          gradYear: 2025,
          isPublic: true,
          getScouted: true,
        },
      },
    },
    include: { profile: true },
  });

  // Ensure profile fields are set if user already existed
  if (masterStudent.profile) {
    await prisma.profile.update({
      where: { userId: masterStudent.id },
      data: {
        displayName: "Master Student",
        bio: "CodeQuest Master Student & Competitive Programmer.",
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
        country: "India",
        languages: "JavaScript,Python,C++,Java",
        college: "National Institute of Technology",
        gradYear: 2025,
      },
    });
  }

  console.log("Master Student ready:", masterStudent.email, "(ID:", masterStudent.id, ")");

  // Auto-enroll master student in all existing communities
  const communities = await prisma.community.findMany();
  for (const comm of communities) {
    await prisma.communityMember.upsert({
      where: {
        communityId_userId: {
          communityId: comm.id,
          userId: masterStudent.id,
        },
      },
      update: { role: "MEMBER" },
      create: {
        communityId: comm.id,
        userId: masterStudent.id,
        role: "MEMBER",
      },
    });
  }
  console.log("Master Student enrolled in", communities.length, "communities.");

  // 2. Create / Upsert Master Recruiter
  const masterRecruiter = await prisma.user.upsert({
    where: { email: "recruiter@codequest.dev" },
    update: {
      username: "master_recruiter",
      displayName: "Master Recruiter",
      role: "COMPANY",
      passwordHash,
    },
    create: {
      email: "recruiter@codequest.dev",
      username: "master_recruiter",
      displayName: "Master Recruiter",
      role: "COMPANY",
      passwordHash,
      profile: {
        create: {
          displayName: "Master Recruiter",
          bio: "CodeQuest Enterprise Hiring Partner & Talent Lead.",
          currentRank: "DIAMOND",
          rating: 1900,
          country: "India",
          isPublic: true,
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
    include: { profile: true, company: true },
  });

  if (masterRecruiter.company) {
    await prisma.company.update({
      where: { id: masterRecruiter.company.id },
      data: {
        name: "CodeQuest Talent Labs",
        slug: "codequest-talent-labs",
        website: "https://talent.codequest.dev",
        industry: "Technology & Software",
        companySize: "250-500",
        planTier: "ENTERPRISE",
        challengeCredits: 999,
        isVerified: true,
      },
    });
  } else {
    await prisma.company.create({
      data: {
        userId: masterRecruiter.id,
        name: "CodeQuest Talent Labs",
        slug: "codequest-talent-labs",
        website: "https://talent.codequest.dev",
        industry: "Technology & Software",
        companySize: "250-500",
        planTier: "ENTERPRISE",
        challengeCredits: 999,
        isVerified: true,
      },
    });
  }

  console.log("Master Recruiter ready:", masterRecruiter.email, "(ID:", masterRecruiter.id, ")");

  // 3. Update all existing CompanyChallenges to use ₹ instead of $
  const challenges = await prisma.companyChallenge.findMany();
  for (const ch of challenges) {
    let newSalary = ch.salaryRange;
    let newPrize = ch.prizePool;

    if (newSalary) {
      newSalary = newSalary
        .replace(/\$165,000 - \$215,000/g, "₹25,00,000 - ₹38,00,000")
        .replace(/\$130,000 - \$160,000/g, "₹18,00,000 - ₹25,00,000")
        .replace(/\$210,000 - \$280,000/g, "₹35,00,000 - ₹50,00,000")
        .replace(/\$120,000 - \$160,000/g, "₹18,00,000 - ₹28,00,000")
        .replace(/\$([0-9,]+)/g, "₹$1");
    }

    if (newPrize) {
      newPrize = newPrize
        .replace(/\$2,500/g, "₹1,50,000")
        .replace(/\$500/g, "₹50,000")
        .replace(/\$5,000/g, "₹3,00,000")
        .replace(/\$1,000/g, "₹75,000")
        .replace(/\$([0-9,]+)/g, "₹$1");
    }

    await prisma.companyChallenge.update({
      where: { id: ch.id },
      data: {
        salaryRange: newSalary,
        prizePool: newPrize,
      },
    });
    console.log(`Updated challenge "${ch.title}": salary=${newSalary}, prize=${newPrize}`);
  }

  console.log("Database update complete!");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();

    // 4. Synchronize databases across all target paths
    const dbPaths = [
      path.resolve(__dirname, '../backend/prisma/dev.db'),
      path.resolve(__dirname, '../frontend/prisma/dev.db'),
      path.resolve(__dirname, '../prisma/dev.db'),
    ];

    const sourceDb = path.resolve(__dirname, '../backend/prisma/dev.db');
    if (fs.existsSync(sourceDb)) {
      for (const target of dbPaths) {
        if (target !== sourceDb) {
          try {
            fs.copyFileSync(sourceDb, target);
            console.log(`Synced dev.db to: ${target}`);
          } catch (e) {
            console.warn(`Could not sync to ${target}:`, e.message);
          }
        }
      }
    }
  });
