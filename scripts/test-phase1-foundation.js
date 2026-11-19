import jwt from "jsonwebtoken";
import { io as ioClient } from "socket.io-client";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "nexus_super_secret_jwt_key_32bytes_min_length_12345";
const BACKEND_URL = "http://localhost:5001";
const FRONTEND_URL = "http://localhost:3000";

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

async function runTests() {
  console.log("\n=======================================================");
  console.log("NEXUS Phase 1: Foundation Integration Test Suite");
  console.log("=======================================================\n");

  // 1. Verify Database State
  console.log("--- TEST GROUP 1: Database Seed & Integrity ---");
  const communities = await prisma.community.findMany({
    include: { channels: true, members: true },
  });
  assert(communities.length >= 3, `Seeded communities count >= 3 (found ${communities.length})`);

  const nexusOfficial = communities.find((c) => c.slug === "nexus-official");
  assert(nexusOfficial !== undefined, "NEXUS Official community exists");
  assert(nexusOfficial?.iconKey === "terminal", `NEXUS Official iconKey is 'terminal' (got '${nexusOfficial?.iconKey}')`);

  // Verify zero emoji icons
  const emojiRegex = /[\u{1F300}-\u{1F9FF}]/u;
  const hasEmoji = communities.some((c) => emojiRegex.test(c.icon || ""));
  assert(!hasEmoji, "No emoji icons found in community records");

  const channelNames = (nexusOfficial?.channels || []).map((ch) => ch.name);
  assert(channelNames.includes("general"), "NEXUS Official has #general channel");
  assert(channelNames.includes("Arena Lounge"), "NEXUS Official has 'Arena Lounge' voice room");

  // 2. Route Protection & Unauthenticated Rejection
  console.log("\n--- TEST GROUP 2: Route Protection & 401 Enforcement ---");
  const pubHealth = await fetch(`${FRONTEND_URL}/api/health`);
  assert(pubHealth.status === 200, "Frontend /api/health is publicly accessible (200)");

  const unauthVoice = await fetch(`${BACKEND_URL}/api/voice/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ roomName: "Arena Lounge" }),
  });
  assert(unauthVoice.status === 401, "Backend /api/voice/token rejects unauthenticated requests (401)");

  const unauthComm = await fetch(`${BACKEND_URL}/api/communities`);
  assert(unauthComm.status === 401, "Backend /api/communities rejects unauthenticated requests (401)");

  // 3. User Authentication & Token Generation
  console.log("\n--- TEST GROUP 3: LiveKit Voice Token Minting ---");
  const demoUser = await prisma.user.findFirst({ where: { email: "alex@nexus.dev" } });
  assert(demoUser !== null, "Demo user alex@nexus.dev exists in database");

  // Ensure second demo user exists for peer testing
  let peerUser = await prisma.user.findFirst({ where: { email: "sarah@nexus.dev" } });
  if (!peerUser) {
    peerUser = await prisma.user.create({
      data: {
        email: "sarah@nexus.dev",
        username: "sarah_t",
        role: "USER",
      },
    });
  }

  // Ensure peerUser is member of NEXUS Official
  const isPeerMember = nexusOfficial.members.some((m) => m.userId === peerUser.id);
  if (!isPeerMember) {
    await prisma.communityMember.create({
      data: {
        communityId: nexusOfficial.id,
        userId: peerUser.id,
        role: "MEMBER",
      },
    });
  }

  const userToken = jwt.sign(
    { id: demoUser.id, email: demoUser.email, username: demoUser.username, role: demoUser.role },
    JWT_SECRET,
    { expiresIn: "2h" }
  );

  const peerToken = jwt.sign(
    { id: peerUser.id, email: peerUser.email, username: peerUser.username, role: peerUser.role },
    JWT_SECRET,
    { expiresIn: "2h" }
  );

  const authVoiceRes = await fetch(`${BACKEND_URL}/api/voice/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify({
      roomName: "Arena Lounge",
      roomType: "COMMUNITY_VOICE",
      communitySlug: "nexus-official",
    }),
  });
  assert(authVoiceRes.status === 200, "Authenticated voice token request returns 200");
  const voiceTokenData = await authVoiceRes.json();
  assert(typeof voiceTokenData.token === "string" && voiceTokenData.token.length > 20, "Returned valid signed LiveKit JWT token");
  assert(voiceTokenData.roomName === "Arena Lounge", "Returned matching voice room name");

  // Verify claims inside the LiveKit JWT
  const decodedVoiceToken = jwt.decode(voiceTokenData.token);
  assert(decodedVoiceToken.video?.room === "Arena Lounge", "Voice token contains room claim for Arena Lounge");
  assert(decodedVoiceToken.video?.roomJoin === true, "Voice token grants roomJoin permission");

  // 4. Socket.io Authentication Handshake
  console.log("\n--- TEST GROUP 4: Socket.io Handshake Authentication ---");
  const unauthSocketResult = await new Promise((resolve) => {
    const s = ioClient(BACKEND_URL, {
      transports: ["websocket"],
      reconnection: false,
      timeout: 3000,
    });
    s.on("connect_error", (err) => {
      s.disconnect();
      resolve(err.message);
    });
    s.on("connect", () => {
      s.disconnect();
      resolve("connected");
    });
  });
  assert(
    unauthSocketResult.toLowerCase().includes("unauthorized") || unauthSocketResult.toLowerCase().includes("auth"),
    `Unauthenticated socket connection rejected with unauthorized error (got '${unauthSocketResult}')`
  );

  const authSocket = await new Promise((resolve, reject) => {
    const s = ioClient(BACKEND_URL, {
      transports: ["websocket"],
      auth: { token: userToken },
      reconnection: false,
      timeout: 4000,
    });
    s.on("connect", () => resolve(s));
    s.on("connect_error", (err) => reject(err));
  });
  assert(authSocket.connected === true, "Authenticated user socket connection established successfully");

  const peerSocket = await new Promise((resolve, reject) => {
    const s = ioClient(BACKEND_URL, {
      transports: ["websocket"],
      auth: { token: peerToken },
      reconnection: false,
      timeout: 4000,
    });
    s.on("connect", () => resolve(s));
    s.on("connect_error", (err) => reject(err));
  });
  assert(peerSocket.connected === true, "Authenticated peer socket connection established successfully");

  // 5. Real-Time Chat Channel Workflow
  console.log("\n--- TEST GROUP 5: End-to-End Chat Workflow ---");
  const generalCh = nexusOfficial.channels.find((c) => c.name === "general");
  assert(generalCh !== undefined, "Found #general channel ID");

  // Both join #general
  await Promise.all([
    new Promise((resolve) => {
      authSocket.once("chat:channel:joined", resolve);
      authSocket.emit("chat:channel:join", { channelId: generalCh.id });
    }),
    new Promise((resolve) => {
      peerSocket.once("chat:channel:joined", resolve);
      peerSocket.emit("chat:channel:join", { channelId: generalCh.id });
    }),
  ]);
  assert(true, "Both user and peer joined #general channel");

  const messagePromise = new Promise((resolve) => {
    peerSocket.once("chat:message:new", (msg) => resolve(msg));
  });
  const testMsgContent = `Automated verification ping #${Date.now()}`;
  authSocket.emit("chat:message:send", {
    channelId: generalCh.id,
    content: testMsgContent,
  });
  const receivedMsg = await messagePromise;
  assert(receivedMsg.content === testMsgContent, "Peer received broadcast chat:message:new with matching content");
  assert(receivedMsg.user?.username === demoUser.username, "Message author matches sender username");

  // 6. Real-Time Voice Lounges Workflow (Multi-Peer Signaling)
  console.log("\n--- TEST GROUP 6: End-to-End Voice Room Workflow ---");
  const voiceJoinPromise = new Promise((resolve) => {
    authSocket.once("voice:room:joined", (data) => resolve(data));
  });
  authSocket.emit("voice:room:join", {
    roomName: "Arena Lounge",
    muted: false,
    deafened: false,
  });
  const voiceJoinData = await voiceJoinPromise;
  assert(voiceJoinData.roomName === "Arena Lounge", "User received voice:room:joined confirmation for Arena Lounge");
  assert(voiceJoinData.participants.some((p) => p.id === demoUser.id), "User appears in voice room participant list");

  // Peer joins the same room
  const peerJoinPromise = new Promise((resolve) => {
    peerSocket.once("voice:room:joined", (data) => resolve(data));
  });
  peerSocket.emit("voice:room:join", {
    roomName: "Arena Lounge",
    muted: false,
    deafened: false,
  });
  const peerJoinData = await peerJoinPromise;
  assert(peerJoinData.participants.length >= 2, `Voice room has multiple peers (${peerJoinData.participants.length} connected)`);

  // Speaking indicator: user speaks -> peer receives update
  const speakingPromise = new Promise((resolve) => {
    peerSocket.once("voice:speaking:update", (data) => resolve(data));
  });
  authSocket.emit("voice:speaking", {
    roomName: "Arena Lounge",
    isSpeaking: true,
  });
  const speakingData = await speakingPromise;
  assert(speakingData.userId === demoUser.id && speakingData.isSpeaking === true, "Peer received voice:speaking:update when user spoke");

  // Mute state: user mutes -> peer receives update
  const mutePromise = new Promise((resolve) => {
    peerSocket.once("voice:state:changed", (data) => resolve(data));
  });
  authSocket.emit("voice:state:update", {
    roomName: "Arena Lounge",
    muted: true,
    deafened: false,
  });
  const muteData = await mutePromise;
  assert(muteData.userId === demoUser.id && muteData.muted === true, "Peer received voice:state:changed with muted: true");

  // User leaves voice room -> peer receives updated participant list without user
  const leavePromise = new Promise((resolve) => {
    peerSocket.on("voice:room:participants", (data) => {
      if (!data.participants.some((p) => p.id === demoUser.id)) {
        resolve(data);
      }
    });
  });
  authSocket.emit("voice:room:leave", { roomName: "Arena Lounge" });
  const leaveData = await leavePromise;
  assert(!leaveData.participants.some((p) => p.id === demoUser.id), "Peer received updated roster showing user left voice room");

  // Cleanup
  peerSocket.emit("voice:room:leave", { roomName: "Arena Lounge" });
  authSocket.disconnect();
  peerSocket.disconnect();

  console.log("\n=======================================================");
  console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log("=======================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests()
  .catch((err) => {
    console.error("Test execution error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
