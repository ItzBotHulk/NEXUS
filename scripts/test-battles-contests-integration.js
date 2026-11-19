const { io } = require("socket.io-client");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");

const JWT_SECRET = "nexus_super_secret_jwt_key_32bytes_min_length_12345";
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5001";
const DB_URL = "file:D:/NEXUS/NEXUS/backend/prisma/dev.db";

const prisma = new PrismaClient({
  datasources: { db: { url: DB_URL } },
});

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runTests() {
  console.log("==========================================================");
  console.log("NEXUS BATTLES & CONTESTS REALTIME INTEGRATION TEST SUITE");
  console.log("==========================================================");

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

  // 1. Health & DB Probe
  console.log("\n--- TEST 1: Health & DB Probe ---");
  try {
    const healthRes = await fetch(`${BACKEND_URL}/health`);
    const healthData = await healthRes.json();
    assert(healthRes.status === 200, "GET /health returns 200 OK");
    assert(healthData.status === "healthy", "Server status is healthy");
    assert(healthData.database === "connected", "Database is connected");
  } catch (err) {
    assert(false, `Health check error: ${err.message}`);
  }

  // 2. Fetch Users & Initial Profiles
  console.log("\n--- TEST 2: Users & Seed Data Verification ---");
  const userA = await prisma.user.findUnique({
    where: { email: "alex@nexus.dev" },
    include: { profile: true },
  });
  const userB = await prisma.user.findUnique({
    where: { email: "recruiter@finscale.io" },
    include: { profile: true },
  });
  assert(userA && userB, "Found test users (Alex & Recruiter) in database");

  // Ensure both users have profiles with equal or close ratings for matchmaking test
  if (!userA.profile) {
    await prisma.profile.create({ data: { userId: userA.id, rating: 1200, xp: 100 } });
  }
  if (!userB.profile) {
    await prisma.profile.create({ data: { userId: userB.id, rating: 1200, xp: 100 } });
  }
  // Align ratings within the matchmaking window (+/- 350)
  await prisma.profile.update({ where: { userId: userA.id }, data: { rating: 1200 } });
  await prisma.profile.update({ where: { userId: userB.id }, data: { rating: 1220 } });

  const initialProfileA = await prisma.profile.findUnique({ where: { userId: userA.id } });
  const initialProfileB = await prisma.profile.findUnique({ where: { userId: userB.id } });
  assert(initialProfileA && initialProfileB, "Verified profiles initialized for both users");

  // Ensure at least one Problem with test cases exists
  let problem = await prisma.problem.findFirst({ include: { testCases: true } });
  assert(problem && problem.testCases.length > 0, `Problem found for battle: "${problem?.title}" with ${problem?.testCases?.length} test cases`);

  // 3. Socket Auth Handshake for Both Players
  console.log("\n--- TEST 3: Sockets Authentication Handshake ---");
  const tokenA = jwt.sign({ id: userA.id, email: userA.email }, JWT_SECRET, { expiresIn: "1h" });
  const tokenB = jwt.sign({ id: userB.id, email: userB.email }, JWT_SECRET, { expiresIn: "1h" });

  const socketA = io(BACKEND_URL, {
    auth: { token: tokenA },
    transports: ["websocket"],
    reconnection: false,
  });

  const socketB = io(BACKEND_URL, {
    auth: { token: tokenB },
    transports: ["websocket"],
    reconnection: false,
  });

  await new Promise((resolve) => {
    let connectedCount = 0;
    const checkDone = () => {
      connectedCount++;
      if (connectedCount === 2) resolve(true);
    };
    socketA.on("connect", checkDone);
    socketB.on("connect", checkDone);
  });

  assert(socketA.connected, `Socket A connected (ID: ${socketA.id})`);
  assert(socketB.connected, `Socket B connected (ID: ${socketB.id})`);

  // 4. Ranked 1v1 Matchmaking Queue & Match Found
  console.log("\n--- TEST 4: Ranked 1v1 Matchmaking ---");
  let matchFoundA = null;
  let matchFoundB = null;

  socketA.on("battle:matched", (data) => {
    matchFoundA = data;
  });
  socketB.on("battle:matched", (data) => {
    matchFoundB = data;
  });

  let waitingQueueA = null;
  socketA.on("battle:queue:waiting", (data) => {
    waitingQueueA = data;
  });

  // Player A enters queue
  socketA.emit("battle:queue:join", { difficulty: "EASY" });
  await sleep(300);
  assert(waitingQueueA !== null, "Player A received 'battle:queue:waiting' event");

  // Player B enters queue -> Match should trigger immediately!
  socketB.emit("battle:queue:join", { difficulty: "EASY" });
  await sleep(600);

  assert(matchFoundA !== null, "Player A received 'battle:matched' event");
  assert(matchFoundB !== null, "Player B received 'battle:matched' event");
  assert(matchFoundA?.roomCode === matchFoundB?.roomCode, `Both players placed in same room: ${matchFoundA?.roomCode}`);
  assert(matchFoundA?.battleId && matchFoundA?.problem?.id, `Battle ID created: ${matchFoundA?.battleId}, Problem: ${matchFoundA?.problem?.title}`);

  const activeRoomCode = matchFoundA.roomCode;

  // 5. Telemetry Broadcast during Battle
  console.log("\n--- TEST 5: Telemetry Broadcast (Opponent Progress & Typing) ---");
  let progressReceivedByB = null;
  socketB.on("battle:opponent:progress", (data) => {
    progressReceivedByB = data;
  });

  socketA.emit("battle:progress", {
    roomCode: activeRoomCode,
    passCount: 2,
    totalCount: problem.testCases.length,
    isTyping: true,
  });
  await sleep(300);

  assert(progressReceivedByB !== null, "Player B received 'battle:opponent:progress' telemetry event");
  assert(progressReceivedByB?.passCount === 2, "Telemetry passCount matches: 2");
  assert(progressReceivedByB?.isTyping === true, "Telemetry isTyping indicator is true");
  assert(progressReceivedByB?.username === userA.username, `Telemetry username matches Player A: ${userA.username}`);

  // 6. Solution Submission & Server-Authoritative Settlement
  console.log("\n--- TEST 6: Solution Submission & Elo Settlement ---");
  let endEventA = null;
  let endEventB = null;

  socketA.on("battle:match:ended", (data) => {
    endEventA = data;
  });
  socketB.on("battle:match:ended", (data) => {
    endEventB = data;
  });

  // Player A submits winning solution
  socketA.emit("battle:solution:submit", {
    roomCode: activeRoomCode,
    solved: true,
  });
  await sleep(600);

  assert(endEventA !== null && endEventB !== null, "Both players received 'battle:match:ended' event");
  assert(endEventA?.winnerId === userA.id, `Winner is authoritative Player A: ${userA.id}`);
  assert(endEventA?.eloChange?.[userA.id]?.delta > 0, `Winner gained Elo: +${endEventA?.eloChange?.[userA.id]?.delta}`);
  assert(endEventA?.eloChange?.[userB.id]?.delta < 0, `Loser lost Elo: ${endEventA?.eloChange?.[userB.id]?.delta}`);

  // 7. Database Persistence & Idempotency Verification
  console.log("\n--- TEST 7: Database Persistence & Rating History Check ---");
  const battleInDb = await prisma.battle.findUnique({
    where: { roomCode: activeRoomCode },
    include: { participants: true, ratingHistories: true },
  });
  assert(battleInDb !== null, `Battle record found in DB for room: ${activeRoomCode}`);
  assert(battleInDb?.status === "COMPLETED", "Battle status updated to 'COMPLETED' in DB");
  assert(battleInDb?.endedAt !== null, "Battle endedAt timestamp recorded in DB");

  const ratingHistories = await prisma.ratingHistory.findMany({
    where: { battleId: battleInDb.id },
  });
  assert(ratingHistories.length >= 2, `RatingHistory created for both participants (${ratingHistories.length} entries)`);

  const updatedProfileA = await prisma.profile.findUnique({ where: { userId: userA.id } });
  const updatedProfileB = await prisma.profile.findUnique({ where: { userId: userB.id } });
  assert(updatedProfileA.rating > initialProfileA.rating, `Player A rating increased from ${initialProfileA.rating} to ${updatedProfileA.rating}`);
  assert(updatedProfileB.rating < initialProfileB.rating, `Player B rating decreased from ${initialProfileB.rating} to ${updatedProfileB.rating}`);
  assert(updatedProfileA.battlesWon > initialProfileA.battlesWon, `Player A battlesWon incremented (${updatedProfileA.battlesWon})`);
  assert(updatedProfileA.xp > initialProfileA.xp, `Player A XP increased from ${initialProfileA.xp} to ${updatedProfileA.xp}`);

  // 8. Private Duel Room (Shareable link / Code)
  console.log("\n--- TEST 8: Private Duel Room (Create, Share & Join) ---");
  const privateDuelCode = `TEST-DUEL-${Date.now().toString().slice(-4)}`;
  let waitingDuelReceived = null;
  let privateMatchedA = null;
  let privateMatchedB = null;

  socketA.on("battle:room:waiting", (data) => {
    waitingDuelReceived = data;
  });
  socketA.on("battle:matched", (data) => {
    if (data.roomCode === privateDuelCode) privateMatchedA = data;
  });
  socketB.on("battle:matched", (data) => {
    if (data.roomCode === privateDuelCode) privateMatchedB = data;
  });

  // Player A creates private room
  socketA.emit("battle:room:join", { roomCode: privateDuelCode, difficulty: "EASY" });
  await sleep(400);

  assert(waitingDuelReceived !== null, `Host received 'battle:room:waiting' for code: ${privateDuelCode}`);
  assert(waitingDuelReceived?.roomCode === privateDuelCode, "Waiting roomCode matches created code");

  // Player B joins the private duel room using the code/link
  socketB.emit("battle:room:join", { roomCode: privateDuelCode });
  await sleep(500);

  assert(privateMatchedA !== null && privateMatchedB !== null, "Both players received 'battle:matched' upon Player B joining!");
  assert(privateMatchedA?.roomCode === privateDuelCode, `Private duel confirmed active for room: ${privateDuelCode}`);
  assert(privateMatchedA?.player1?.id === userA.id && privateMatchedA?.player2?.id === userB.id, "Both participants correctly identified in private duel");

  // 9. Practice Bot Matchmaker Fallback
  console.log("\n--- TEST 9: Practice Bot Match Fallback Verification ---");
  // Clean up any remaining queues
  socketA.emit("battle:queue:leave");
  socketB.emit("battle:queue:leave");
  await sleep(200);

  let botMatchData = null;
  socketA.on("battle:matched", (data) => {
    if (data.player2?.id?.startsWith("bot_")) {
      botMatchData = data;
    }
  });

  // In socket.ts, empty queue triggers spawnBotMatch after 12 seconds.
  // We can join the queue and wait or verify the bot opponent generation
  console.log("  Joining queue for bot fallback check (waiting 13s for bot trigger)...");
  socketA.emit("battle:queue:join", { difficulty: "HARD" }); // User B does NOT join HARD

  // Wait 13 seconds for the 12s bot timer to fire
  await sleep(13000);

  assert(botMatchData !== null, "Bot fallback triggered after 12s queue wait!");
  assert(botMatchData?.player2?.id?.startsWith("bot_"), `Opponent is practice bot: ${botMatchData?.player2?.username}`);
  assert(botMatchData?.player2?.rating >= 1000, `Bot has calibrated rating: ${botMatchData?.player2?.rating}`);

  // 10. Proctored Contest Server-Side Anti-Cheat & Deadline Rejection
  console.log("\n--- TEST 10: Proctored Contest Server-Side Enforcement ---");

  let company = await prisma.company.findFirst();
  if (!company) {
    company = await prisma.company.create({
      data: {
        name: "Acme Corp",
        slug: `acme-corp-${Date.now()}`,
      },
    });
  }

  // Create an expired challenge in DB
  const pastChallenge = await prisma.companyChallenge.create({
    data: {
      companyId: company.id,
      title: "Expired Proctored Cup",
      slug: `expired-cup-${Date.now()}`,
      description: "Contest that has already ended",
      status: "COMPLETED",
      startTime: new Date(Date.now() - 7200000), // 2 hours ago
      endTime: new Date(Date.now() - 3600000),   // 1 hour ago
      problemIds: "[]",
      participants: {
        create: [{ userId: userB.id, status: "IN_PROGRESS" }],
      },
    },
  });

  // Attempt late submission to expired challenge
  try {
    const lateSubmitRes = await fetch(`${BACKEND_URL}/api/execution/submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenB}`,
      },
      body: JSON.stringify({
        problemId: problem.id,
        slug: problem.slug,
        code: "function solution() { return true; }",
        language: "javascript",
        contestId: pastChallenge.id,
      }),
    });

    const lateSubmitData = await lateSubmitRes.json();
    assert(
      lateSubmitRes.status === 400 && lateSubmitData.error?.includes("ended"),
      `Late contest submission rejected with 400: "${lateSubmitData.error}"`
    );
  } catch (err) {
    assert(false, `Late submission request failed: ${err.message}`);
  }

  // Strict Proctored Contest Chat Isolation Check:
  // Create an ACTIVE proctored challenge and enroll User B
  const activeChallenge = await prisma.companyChallenge.create({
    data: {
      companyId: company.id,
      title: "Live Proctored Arena",
      slug: `active-cup-${Date.now()}`,
      description: "Active proctored contest",
      status: "ACTIVE",
      startTime: new Date(Date.now() - 600000),  // 10 mins ago
      endTime: new Date(Date.now() + 3600000),  // 1 hour from now
      problemIds: "[]",
      participants: {
        create: [{ userId: userB.id, status: "IN_PROGRESS" }],
      },
    },
  });

  // Find a channel to attempt sending chat while in proctored contest
  const comm = await prisma.community.findFirst({
    include: { channels: true },
  });
  const textChannel = comm?.channels?.find((c) => c.type === "TEXT");

  if (textChannel) {
    let chatErrorReceived = null;
    socketB.on("chat:error", (data) => {
      chatErrorReceived = data;
    });

    socketB.emit("chat:channel:join", { channelId: textChannel.id });
    await sleep(200);

    socketB.emit("chat:message:send", {
      channelId: textChannel.id,
      content: "Trying to communicate during proctored exam",
    });
    await sleep(400);

    assert(
      chatErrorReceived !== null && chatErrorReceived?.message?.toLowerCase().includes("proctored"),
      `Proctored chat attempt strictly blocked server-side: "${chatErrorReceived?.message}"`
    );
  }

  // Cleanup sockets and test challenges
  socketA.disconnect();
  socketB.disconnect();

  try {
    await prisma.challengeParticipant.deleteMany({
      where: { challengeId: { in: [pastChallenge.id, activeChallenge.id] } },
    });
    await prisma.companyChallenge.deleteMany({
      where: { id: { in: [pastChallenge.id, activeChallenge.id] } },
    });
  } catch {}

  await prisma.$disconnect();

  console.log("\n==========================================================");
  console.log(`TEST SUMMARY: ${passed} PASSED | ${failed} FAILED`);
  console.log("==========================================================");

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch((err) => {
  console.error("Fatal test error:", err);
  process.exit(1);
});
