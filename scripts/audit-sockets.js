const fs = require('fs');

const content = fs.readFileSync('backend/src/realtime/socket.ts', 'utf8');

const onEvents = new Set();
const regexOn = /socket\.on\(\s*["']([^"']+)["']/g;
let m;
while ((m = regexOn.exec(content)) !== null) {
  onEvents.add(m[1]);
}

const emitEvents = new Set();
const regexEmit = /\.(emit)\(\s*["']([^"']+)["']/g;
while ((m = regexEmit.exec(content)) !== null) {
  emitEvents.add(m[2]);
}

console.log('--- SOCKET EVENTS AUDIT ---');
console.log('Inbound Socket Events (Clients -> Server):', Array.from(onEvents));
console.log('Outbound Socket Events (Server -> Clients):', Array.from(emitEvents));

fs.writeFileSync('docs/progress/step1-socket-events.json', JSON.stringify({
  inbound: Array.from(onEvents),
  outbound: Array.from(emitEvents),
}, null, 2));
