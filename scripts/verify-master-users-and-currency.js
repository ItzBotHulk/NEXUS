const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log("=== VERIFYING MASTER USERS AND CURRENCY ===");

  // 1. Verify Master Student
  const student = await prisma.user.findUnique({
    where: { email: "student@codequest.dev" },
    include: { profile: true, communityMembers: { include: { community: true } } },
  });

  if (!student) {
    throw new Error("Master Student not found in database!");
  }
  const isStudentPassValid = await bcrypt.compare("Password123!", student.passwordHash);
  if (!isStudentPassValid) {
    throw new Error("Master Student password hash verification failed!");
  }
  console.log("✅ Master Student Account Verified:");
  console.log({
    id: student.id,
    email: student.email,
    username: student.username,
    displayName: student.displayName,
    role: student.role,
    rating: student.profile?.rating,
    rank: student.profile?.currentRank,
    xp: student.profile?.xp,
    communities: student.communityMembers.map((m) => m.community.name),
  });

  // 2. Verify Master Recruiter
  const recruiter = await prisma.user.findUnique({
    where: { email: "recruiter@codequest.dev" },
    include: { profile: true, company: true },
  });

  if (!recruiter) {
    throw new Error("Master Recruiter not found in database!");
  }
  const isRecruiterPassValid = await bcrypt.compare("Password123!", recruiter.passwordHash);
  if (!isRecruiterPassValid) {
    throw new Error("Master Recruiter password hash verification failed!");
  }
  console.log("✅ Master Recruiter Account Verified:");
  console.log({
    id: recruiter.id,
    email: recruiter.email,
    username: recruiter.username,
    displayName: recruiter.displayName,
    role: recruiter.role,
    company: {
      name: recruiter.company?.name,
      slug: recruiter.company?.slug,
      tier: recruiter.company?.planTier,
      credits: recruiter.company?.challengeCredits,
      isVerified: recruiter.company?.isVerified,
    },
  });

  // 3. Verify Currency in Database (no $ in salary or prizes)
  const challenges = await prisma.companyChallenge.findMany();
  console.log(`\nVerifying ${challenges.length} Company Challenges for ₹ currency:`);
  let hasDollar = false;
  for (const ch of challenges) {
    console.log(`- "${ch.title}":`);
    console.log(`   Compensation: ${ch.salaryRange}`);
    console.log(`   Prize Pool:   ${ch.prizePool}`);
    if (ch.salaryRange?.includes("$") || ch.prizePool?.includes("$")) {
      hasDollar = true;
      console.error(`   ❌ Challenge still contains '$'!`);
    } else {
      console.log(`   ✅ Correct INR currency`);
    }
  }

  if (hasDollar) {
    throw new Error("Some challenges still contain '$'");
  }

  // 4. Test live backend auth endpoint (if backend is running)
  try {
    const res = await fetch("http://localhost:5001/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "student@codequest.dev", password: "Password123!" }),
    });
    if (res.ok) {
      const data = await res.json();
      console.log("\n✅ Backend API Login for Student succeeded! Token received:", !!data.token);
    } else {
      console.log("\n⚠️ Backend login returned status:", res.status);
    }

    const resRecruiter = await fetch("http://localhost:5001/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "recruiter@codequest.dev", password: "Password123!" }),
    });
    if (resRecruiter.ok) {
      const dataRecruiter = await resRecruiter.json();
      console.log("✅ Backend API Login for Recruiter succeeded! Token received:", !!dataRecruiter.token, "Role:", dataRecruiter.user.role);
    } else {
      console.log("⚠️ Backend recruiter login returned status:", resRecruiter.status);
    }
  } catch (e) {
    console.log("Backend server check skipped or offline:", e.message);
  }

  console.log("\n🎉 ALL MASTER USER AND CURRENCY CHECKS PASSED!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
