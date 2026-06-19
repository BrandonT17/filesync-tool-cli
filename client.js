const { io } = require("socket.io-client");

const command = process.argv[2]; // host or join
const roomCode = process.argv[3]; // get roomcode arg

const socket = io("http://localhost:3000"); // localhost for now

socket.on("connect", () => {
  if (command === "host") {
    socket.emit("host");
  } else if (command === "join") {
    socket.emit("join", roomCode);
  }
});

socket.on("room_created", (roomCode) => {
  console.log(`Room created with code: ${roomCode}`);
});

socket.on("peer_joined", (peerId) => {
  console.log(`Peer ${peerId} joined the room`);
});

socket.on("error", (msg) => {
  console.log(`Error: ${msg}`);
});
