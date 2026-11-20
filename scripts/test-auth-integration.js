const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");

const JWT_SECRET = "nexus_super_secret_jwt_key_32bytes_min_length_12345";
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5001";
const DB_URL = "file:D:/NEXUS/NEXUS/backend/prisma/dev.db";

const prisma = new PrismaClient({
  datasources: { db: { url: DB_URL } },
});

async function runTests() {
  console.log("==================================================");
  console.log("NEXUS AUTHENTICATION & REGISTRATION TEST SUITE");
  console.log("==================================================");

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failed++;
    }
  }

  // 1. Health Probe
  console.log("\n--- TEST 1: Health Probe ---");
  try {
    const res = await fetch(`${BACKEND_URL}/health`);
    const data = await res.json();
    assert(res.status === 200, "Backend /health returns 200 OK");
    assert(data.status === "healthy", "Server reports healthy");
    assert(data.database === "connected", "Database reports connected");
  } catch (err) {
    assert(false, `Health check error: ${err.message}`);
  }

  // 2. Demo User Authentication Check
  console.log("\n--- TEST 2: Demo Credentials Authentication ---");
  try {
    // A: Invalid password
    const badRes = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "alex@nexus.dev", password: "wrongpassword" }),
    });
    assert(badRes.status === 401, "Invalid password correctly rejected with 401 Unauthorized");

    // B: Valid Alex Login
    const alexRes = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "alex@nexus.dev", password: "password123" }),
    });
    const alexData = await alexRes.json();
    assert(alexRes.status === 200, "Alex login returns 200 OK");
    assert(typeof alexData.token === "string" && alexData.token.length > 20, "Returns valid JWT token");
    assert(alexData.user.username === "alex_coder", `Correct username returned: ${alexData.user.username}`);
    assert(alexData.user.role === "USER" || alexData.user.role === "ADMIN", "Role is valid (USER/ADMIN)");

    // C: Valid Recruiter Login
    const recRes = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "recruiter@finscale.io", password: "password123" }),
    });
    const recData = await recRes.json();
    assert(recRes.status === 200, "Recruiter login returns 200 OK");
    assert(recData.user.role === "COMPANY", "Recruiter role is COMPANY");
  } catch (err) {
    assert(false, `Login test error: ${err.message}`);
  }

  // 3. New Developer Registration Flow
  console.log("\n--- TEST 3: New Developer Registration ---");
  const rand = Date.now().toString().slice(-4);
  const newDevEmail = `newdev_${rand}@nexus.dev`;
  const newDevUsername = `dev_${rand}`;
  const newDevPassword = "securePassword123!";

  try {
    // Invalid payload check (short password)
    const invalidRes = await fetch(`${BACKEND_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: "USER",
        email: newDevEmail,
        username: newDevUsername,
        password: "123", // too short
      }),
    });
    assert(invalidRes.status === 400, "Short password rejected with 400 Bad Request");

    // Valid Developer Registration
    const regRes = await fetch(`${BACKEND_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: "USER",
        email: newDevEmail,
        username: newDevUsername,
        password: newDevPassword,
      }),
    });
    const regData = await regRes.json();
    assert(regRes.status === 201, "New developer registration returns 201 Created");
    assert(regData.user.email === newDevEmail, "Returned user email matches registration input");
    assert(regData.user.role === "USER", "User role is USER");

    // Database verification
    const dbUser = await prisma.user.findUnique({
      where: { email: newDevEmail },
      include: { profile: true, communityMembers: { include: { community: true } } },
    });
    assert(dbUser !== null, "User record persisted in SQLite database");
    assert(dbUser?.profile?.rating === 1200 || dbUser?.profile?.rating === 1000, `Starting rating is calibrated (${dbUser?.profile?.rating})`);
    assert(
      dbUser?.communityMembers?.some((m) => m.community?.slug === "nexus-official"),
      "User automatically enrolled in 'nexus-official' community"
    );

    // Verify login with newly registered developer
    const newLoginRes = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newDevEmail, password: newDevPassword }),
    });
    assert(newLoginRes.status === 200, "Newly registered developer can immediately log in");
  } catch (err) {
    assert(false, `Developer registration error: ${err.message}`);
  }

  // 4. New Company / Recruiter Registration Flow
  console.log("\n--- TEST 4: New Company Recruiter Registration ---");
  const randCo = Date.now().toString().slice(-4);
  const newCoEmail = `talent_${randCo}@scaleup.io`;
  const newCoUsername = `talent_${randCo}`;
  const newCoName = `ScaleUp Systems ${randCo}`;
  const newCoPassword = "corpPassword789!";

  try {
    const regCoRes = await fetch(`${BACKEND_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: "COMPANY",
        email: newCoEmail,
        username: newCoUsername,
        password: newCoPassword,
        companyName: newCoName,
        website: "https://scaleup.io",
        industry: "AI / ML",
        companySize: "51-200",
      }),
    });
    const regCoData = await regCoRes.json();
    assert(regCoRes.status === 201, "New company registration returns 201 Created");
    assert(regCoData.user.role === "COMPANY", "Company role is COMPANY");

    // Database verification
    const dbCoUser = await prisma.user.findUnique({
      where: { email: newCoEmail },
      include: { company: true },
    });
    assert(dbCoUser !== null, "Company user persisted in database");
    assert(dbCoUser?.company !== null, "Company record linked to user");
    assert(dbCoUser?.company?.name === newCoName, `Company name matches: "${dbCoUser?.company?.name}"`);
    assert(dbCoUser?.company?.challengeCredits === 3, `Granted 3 free challenge creation credits (${dbCoUser?.company?.challengeCredits})`);

    // Verify login with newly registered company
    const newCoLoginRes = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newCoEmail, password: newCoPassword }),
    });
    const coLoginData = await newCoLoginRes.json();
    assert(newCoLoginRes.status === 200, "Newly registered company can immediately log in");
    assert(coLoginData.user.company?.id === dbCoUser.company.id, "Login returns linked company profile");
  } catch (err) {
    assert(false, `Company registration error: ${err.message}`);
  }

  // Cleanup test users created during test run
  try {
    await prisma.communityMember.deleteMany({
      where: { user: { email: { in: [newDevEmail, newCoEmail] } } },
    });
    await prisma.profile.deleteMany({
      where: { user: { email: { in: [newDevEmail, newCoEmail] } } },
    });
    await prisma.company.deleteMany({
      where: { user: { email: newCoEmail } },
    });
    await prisma.user.deleteMany({
      where: { email: { in: [newDevEmail, newCoEmail] } },
    });
  } catch {}

  await prisma.$disconnect();

  console.log("\n==================================================");
  console.log(`TEST SUMMARY: ${passed} PASSED | ${failed} FAILED`);
  console.log("==================================================");

  if (failed > 0) process.exit(1);
  else process.exit(0);
}

runTests().catch((err) => {
  console.error("Auth test error:", err);
  process.exit(1);
});
