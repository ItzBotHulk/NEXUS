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
  console.log("==================================================");
  console.log("NEXUS CHAT & VOICE REALTIME INTEGRATION TEST SUITE");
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

  // 1. Health & Readiness
  console.log("\n--- TEST 1: Health & Readiness Probe ---");
  try {
    const healthRes = await fetch(`${BACKEND_URL}/health`);
    const healthData = await healthRes.json();
    assert(healthRes.status === 200, "GET /health returns 200 OK");
    assert(healthData.status === "healthy", "Server reports status: healthy");
    assert(healthData.database === "connected", "Database reports connected");
  } catch (err) {
    assert(false, `Health check error: ${err.message}`);
  }

  // 2. Fetch or seed users for testing
  console.log("\n--- TEST 2: Users & Communities Setup ---");
  const userA = await prisma.user.findUnique({ where: { email: "alex@nexus.dev" } });
  const userB = await prisma.user.findUnique({ where: { email: "recruiter@finscale.io" } });
  assert(userA && userB, "Found test users (Alex & Recruiter) in unified database");

  const community = await prisma.community.findUnique({
    where: { slug: "nexus-official" },
    include: { channels: true },
  });
  assert(community, "Found 'nexus-official' community in unified database");
  const textChannel = community.channels.find((c) => c.type === "TEXT");
  const voiceChannel = community.channels.find((c) => c.type === "VOICE");
  assert(textChannel, `Found default text channel: #${textChannel?.name} (${textChannel?.id})`);
  assert(voiceChannel, `Found default voice channel: ${voiceChannel?.name} (${voiceChannel?.id})`);

  // 3. Voice Token Authorization & Generation
  console.log("\n--- TEST 3: Voice Token Endpoint Authorization ---");
  try {
    // A: Missing auth token
    const unauthRes = await fetch(`${BACKEND_URL}/api/voice/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomName: voiceChannel.name, communitySlug: "nexus-official" }),
    });
    assert(unauthRes.status === 401, "Unauthenticated /api/voice/token request rejected with 401");

    // B: Valid User A Token
    const tokenA = jwt.sign({ id: userA.id, email: userA.email }, JWT_SECRET, { expiresIn: "1h" });
    const authResA = await fetch(`${BACKEND_URL}/api/voice/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({ roomName: voiceChannel.name, communitySlug: "nexus-official" }),
    });
    const authDataA = await authResA.json();
    assert(authResA.status === 200, "Authenticated User A gets 200 OK");
    assert(typeof authDataA.token === "string" && authDataA.token.length > 20, "Returns signed LiveKit token");
    assert(authDataA.roomName === voiceChannel.name, "Returns correct roomName");

    // C: Valid User B Token (Auto-enroll verification)
    const tokenB = jwt.sign({ id: userB.id, email: userB.email }, JWT_SECRET, { expiresIn: "1h" });
    const authResB = await fetch(`${BACKEND_URL}/api/voice/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenB}`,
      },
      body: JSON.stringify({ roomName: voiceChannel.name, communitySlug: "nexus-official" }),
    });
    const authDataB = await authResB.json();
    assert(authResB.status === 200, "User B gets 200 OK (auto-enrolled if needed)");
    assert(authDataB.identity === userB.id, "Returns User B identity in LiveKit token");
  } catch (err) {
    assert(false, `Voice token test error: ${err.message}`);
  }

  // 4. Socket Handshake Authentication
  console.log("\n--- TEST 4: Socket.io Handshake Authentication ---");
  const tokenA = jwt.sign({ id: userA.id, email: userA.email }, JWT_SECRET, { expiresIn: "1h" });
  const tokenB = jwt.sign({ id: userB.id, email: userB.email }, JWT_SECRET, { expiresIn: "1h" });
  const badToken = "invalid.jwt.signature";

  // Invalid Token Check
  await new Promise((resolve) => {
    const badSocket = io(BACKEND_URL, {
      auth: { token: badToken },
      transports: ["websocket"],
      reconnection: false,
    });
    badSocket.on("connect_error", (err) => {
      assert(err.message.includes("authentication"), `Invalid token rejected: ${err.message}`);
      badSocket.disconnect();
      resolve();
    });
    badSocket.on("connect", () => {
      assert(false, "Invalid token should NOT connect");
      badSocket.disconnect();
      resolve();
    });
  });

  // Client A and Client B Connect
  const socketA = io(BACKEND_URL, { auth: { token: tokenA }, transports: ["websocket"] });
  const socketB = io(BACKEND_URL, { auth: { token: tokenB }, transports: ["websocket"] });

  await Promise.all([
    new Promise((resolve) => socketA.on("connect", resolve)),
    new Promise((resolve) => socketB.on("connect", resolve)),
  ]);
  assert(socketA.connected, "Client A (Alex) connected to Socket.io");
  assert(socketB.connected, "Client B (Recruiter) connected to Socket.io");

  // 5. Channel Join & Confirmation
  console.log("\n--- TEST 5: Channel Join Flow & Confirmation ---");
  await new Promise((resolve) => {
    socketA.emit("chat:channel:join", { channelId: textChannel.id });
    socketA.on("chat:channel:joined", (data) => {
      assert(data.channelId === textChannel.id, "Client A received 'chat:channel:joined' confirmation");
      resolve();
    });
  });

  await new Promise((resolve) => {
    socketB.emit("chat:channel:join", { channelId: textChannel.id });
    socketB.on("chat:channel:joined", (data) => {
      assert(data.channelId === textChannel.id, "Client B received 'chat:channel:joined' confirmation");
      resolve();
    });
  });

  // 6. Two-Client Realtime Message Delivery & ACK
  console.log("\n--- TEST 6: Realtime Message Exchange & Database Persistence ---");
  const testMessageText = `Automated verification message ${Date.now()}`;
  const clientTempId = `temp-test-${Date.now()}`;

  let clientAReceivedAck = false;
  let clientBReceivedMessage = false;
  let receivedMessageId = null;

  await new Promise((resolve) => {
    // Client A listens for ACK
    socketA.on("chat:message:sent", (ack) => {
      if (ack.clientTempId === clientTempId) {
        clientAReceivedAck = true;
        receivedMessageId = ack.messageId;
        assert(true, `Client A received server ACK with messageId: ${ack.messageId}`);
        if (clientBReceivedMessage) resolve();
      }
    });

    // Client B listens for broadcast
    socketB.on("chat:message:new", (msg) => {
      if (msg.content === testMessageText) {
        clientBReceivedMessage = true;
        assert(msg.clientTempId === clientTempId, "Client B received message with matching clientTempId");
        assert(msg.user.username === userA.username, `Client B received message from author: ${msg.user.username}`);
        if (clientAReceivedAck) resolve();
      }
    });

    // Client A sends
    socketA.emit("chat:message:send", {
      channelId: textChannel.id,
      content: testMessageText,
      clientTempId,
    });
  });

  // Verify persistence in unified database
  const dbMessage = await prisma.message.findUnique({
    where: { id: receivedMessageId },
    include: { user: true },
  });
  assert(dbMessage !== null, "Message successfully retrieved from SQLite database");
  assert(dbMessage?.content === testMessageText, "Message content matches database record exactly");
  assert(dbMessage?.userId === userA.id, "Message author foreign key matches Client A userId");

  // 7. Voice Room Signaling: Join, Mute, Speaking & Tab Close Cleanup
  console.log("\n--- TEST 7: Voice Room Signaling, State & Cleanup ---");
  const voiceRoomName = voiceChannel.name;

  // User A joins voice room
  await new Promise((resolve) => {
    socketA.emit("voice:room:join", { roomName: voiceRoomName, muted: false, deafened: false });
    socketA.on("voice:room:joined", (data) => {
      assert(data.roomName === voiceRoomName, `Client A joined voice room: ${data.roomName}`);
      assert(data.participants.some((p) => p.id === userA.id), "Client A appears in voice participants list");
      resolve();
    });
  });

  // User B joins voice room and both see each other
  await new Promise((resolve) => {
    socketB.on("voice:room:participants", (data) => {
      if (data.roomName === voiceRoomName && data.participants.length === 2) {
        const hasA = data.participants.some((p) => p.id === userA.id);
        const hasB = data.participants.some((p) => p.id === userB.id);
        assert(hasA && hasB, "Both Client A and Client B appear in voice:room:participants broadcast");
        resolve();
      }
    });
    socketB.emit("voice:room:join", { roomName: voiceRoomName, muted: false, deafened: false });
  });

  // User A toggles mute -> User B receives update
  await new Promise((resolve) => {
    socketB.on("voice:state:changed", (data) => {
      if (data.userId === userA.id && data.muted === true) {
        assert(true, "Client B received Client A mute state change (muted: true)");
        resolve();
      }
    });
    socketA.emit("voice:state:update", { roomName: voiceRoomName, muted: true, deafened: false });
  });

  // User A speaking indicator -> User B receives update
  await new Promise((resolve) => {
    socketB.on("voice:speaking:update", (data) => {
      if (data.userId === userA.id && data.isSpeaking === true) {
        assert(true, "Client B received Client A speaking indicator (isSpeaking: true)");
        resolve();
      }
    });
    socketA.emit("voice:speaking", { roomName: voiceRoomName, isSpeaking: true });
  });

  // User A disconnects (simulating browser tab close) -> User B receives updated participants without A
  await new Promise((resolve) => {
    socketB.on("voice:room:participants", (data) => {
      if (data.roomName === voiceRoomName && data.participants.length === 1) {
        assert(!data.participants.some((p) => p.id === userA.id), "Client A removed from voice room on tab close/disconnect");
        resolve();
      }
    });
    socketA.disconnect();
  });

  socketB.disconnect();
  await prisma.$disconnect();

  console.log("\n==================================================");
  console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log("==================================================");

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
