const { io } = require("socket.io-client");

const command = process.argv[2]; // 'host' or 'join'
const roomCode = process.argv[3]; // Room code (if joining)

if (!command || (command === "join" && !roomCode)) {
  console.log("Usage:");
  console.log("  Host: node client.js host");
  console.log("  Join: node client.js join <ROOM_CODE>");
  process.exit(1);
}

const socket = io("http://localhost:3000");

socket.on("connect", () => {
  console.log(`Connected to server (${socket.id})`);

  if (command === "host") {
    socket.emit("host");
  } else if (command === "join") {
    socket.emit("join", roomCode);
  }
});

// Host confirmation
socket.on("room_created", (code) => {
  console.log(`\n=================================`);
  console.log(`Room created! Code: ${code}`);
  console.log(`Share this code with your peer.`);
  console.log(`=================================\n`);
});

// Joiner confirmation
socket.on("joined_room", (code) => {
  console.log(`Successfully joined room: ${code}`);
});

// Peer events
socket.on("peer_joined", (peerId) => {
  console.log(`[+] Peer ${peerId} joined the room.`);
});

socket.on("peer_left", (peerId) => {
  console.log(`[-] Peer ${peerId} left the room.`);
});

// Incoming file edit event
socket.on("file_change", (data) => {
  console.log(`\n[Edit received from ${data.sender}]:`);
  console.log(`File: ${data.file} | Op: ${data.operation}`);
});

// Error handling
socket.on("error", (msg) => {
  console.error(`❌ Error: ${msg}`);
  process.exit(1);
});
