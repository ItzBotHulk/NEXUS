const jwt = require('jsonwebtoken');
const { io } = require('socket.io-client');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const secret = 'super-secret-jwt-token-replace-in-production';

async function test() {
  console.log('=== STEP 1 REPRODUCTION & EVIDENCE COLLECTION ===');
  const alexUser = await prisma.user.findUnique({ where: { email: 'alex@nexus.dev' } });
  const recruiterUser = await prisma.user.findUnique({ where: { email: 'recruiter@finscale.io' } });

  console.log('1. User Check:');
  console.log(' - Alex ID:', alexUser?.id, 'Username:', alexUser?.username);
  console.log(' - Recruiter ID:', recruiterUser?.id, 'Username:', recruiterUser?.username);

  // Check channel and community membership
  const channel = await prisma.channel.findFirst({
    where: { name: 'general' },
    include: { community: { include: { members: true } } }
  });

  console.log('\n2. Community & Channel Check:');
  console.log(' - Channel ID:', channel?.id, 'Name:', channel?.name);
  console.log(' - Community:', channel?.community.name, 'Slug:', channel?.community.slug);
  const alexIsMember = channel?.community.members.some(m => m.userId === alexUser.id);
  const recruiterIsMember = channel?.community.members.some(m => m.userId === recruiterUser.id);
  console.log(' - Is Alex a community member in DB?', alexIsMember);
  console.log(' - Is Recruiter a community member in DB?', recruiterIsMember);

  // 3. Test Socket Auth with Frontend Secret vs Backend Secret
  const frontendSecret = 'nexus_super_secret_jwt_key_32bytes_min_length_12345';
  const badToken = jwt.sign({ id: alexUser.id, email: alexUser.email }, frontendSecret);
  console.log('\n3. Socket Authentication Check:');
  const badSocket = io('http://127.0.0.1:5001', { auth: { token: badToken } });
  await new Promise(resolve => {
    badSocket.on('connect_error', (err) => {
      console.log(' - Handshake with Frontend token failed as expected:', err.message);
      badSocket.disconnect();
      resolve();
    });
    badSocket.on('connect', () => {
      console.log(' - Unexpected success with bad token');
      badSocket.disconnect();
      resolve();
    });
  });

  // 4. Test Valid Socket Handshake
  const alexToken = jwt.sign(
    { id: alexUser.id, email: alexUser.email, username: alexUser.username, role: alexUser.role },
    secret,
    { expiresIn: '1h' }
  );
  const recruiterToken = jwt.sign(
    { id: recruiterUser.id, email: recruiterUser.email, username: recruiterUser.username, role: recruiterUser.role },
    secret,
    { expiresIn: '1h' }
  );

  const alexSocket = io('http://127.0.0.1:5001', { auth: { token: alexToken } });
  const recruiterSocket = io('http://127.0.0.1:5001', { auth: { token: recruiterToken } });

  await new Promise(r => alexSocket.on('connect', r));
  console.log(' - Alex connected with backend secret: socket.id =', alexSocket.id);
  await new Promise(r => recruiterSocket.on('connect', r));
  console.log(' - Recruiter connected with backend secret: socket.id =', recruiterSocket.id);

  // 5. Test Channel Join and Message Send
  console.log('\n4. Chat Message Routing & Persistence:');
  alexSocket.emit('chat:channel:join', { channelId: channel.id });
  recruiterSocket.emit('chat:channel:join', { channelId: channel.id });

  let msgReceived = null;
  recruiterSocket.on('chat:message:new', (msg) => {
    msgReceived = msg;
    console.log(' - Recruiter received message broadcast:', msg.content, 'from user:', msg.user?.username);
  });

  const testMsgContent = 'Hello from Alex verification ' + Date.now();
  alexSocket.emit('chat:message:send', { channelId: channel.id, content: testMsgContent });

  await new Promise(r => setTimeout(r, 1200));

  const dbMsg = await prisma.message.findFirst({
    where: { content: testMsgContent },
    include: { user: true }
  });
  console.log(' - Message saved to DB?:', Boolean(dbMsg), 'DB ID:', dbMsg?.id);
  console.log(' - Real-time WS frame delivered to second user?:', Boolean(msgReceived));

  // 6. Test Voice Token Endpoint
  console.log('\n5. Voice Token Endpoint (/api/voice/token):');
  try {
    const voiceResAlex = await fetch('http://127.0.0.1:5001/api/voice/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + alexToken
      },
      body: JSON.stringify({
        roomName: 'Arena Lounge',
        roomType: 'COMMUNITY_VOICE',
        communitySlug: channel.community.slug
      })
    });
    console.log(' - Backend Voice Token Alex status:', voiceResAlex.status);
    const alexVoiceData = await voiceResAlex.json();
    console.log(' - Alex Voice Token response:', alexVoiceData);

    const voiceResRecruiter = await fetch('http://127.0.0.1:5001/api/voice/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + recruiterToken
      },
      body: JSON.stringify({
        roomName: 'Arena Lounge',
        roomType: 'COMMUNITY_VOICE',
        communitySlug: channel.community.slug
      })
    });
    console.log(' - Backend Voice Token Recruiter status:', voiceResRecruiter.status);
    const recruiterVoiceData = await voiceResRecruiter.json();
    console.log(' - Recruiter Voice Token response:', recruiterVoiceData);
  } catch (err) {
    console.error(' - Voice token error:', err.message);
  }

  alexSocket.disconnect();
  recruiterSocket.disconnect();
  console.log('\n=== EVIDENCE COLLECTION COMPLETE ===');
}

test().catch(console.error);
