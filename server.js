const http = require("http");
const socketIO = require("socket.io");
const express = require("express");

const app = express();
const server = http.createServer(app);
const io = socketIO(server);
const port = 3000;

// Store active rooms: { [roomCode]: Set(socketId) }
const rooms = {};

// Generate 4-letter uppercase code
const generateRoomCode = () =>
  Math.random().toString(36).substring(2, 6).toUpperCase();

io.on("connection", (socket) => {
  console.log(`[+] User connected: ${socket.id}`);

  // HOST A ROOM
  socket.on("host", () => {
    let code = generateRoomCode();
    // Ensure room code uniqueness
    while (rooms[code]) {
      code = generateRoomCode();
    }

    rooms[code] = new Set([socket.id]);
    socket.join(code);
    socket.roomCode = code; // Attach room code to socket for easy lookup

    socket.emit("room_created", code);
    console.log(`[Room ${code}] Created by host ${socket.id}`);
  });

  // JOIN A ROOM
  socket.on("join", (code) => {
    const formattedCode = code ? code.toUpperCase() : "";

    if (!rooms[formattedCode]) {
      socket.emit("error", "Room not found.");
      return;
    }

    rooms[formattedCode].add(socket.id);
    socket.join(formattedCode);
    socket.roomCode = formattedCode;

    socket.emit("joined_room", formattedCode);
    // Notify other peers in the room
    socket.to(formattedCode).emit("peer_joined", socket.id);
    console.log(`[Room ${formattedCode}] Peer ${socket.id} joined`);
  });

  // RELAY FILE CHANGES
  socket.on("file_change", (data) => {
    if (!socket.roomCode) return;

    // Broadcast change to everyone in the room except the sender
    socket.to(socket.roomCode).emit("file_change", data);
  });

  // DISCONNECT & CLEANUP
  socket.on("disconnect", () => {
    console.log(`[-] User disconnected: ${socket.id}`);
    const code = socket.roomCode;

    if (code && rooms[code]) {
      rooms[code].delete(socket.id);
      socket.to(code).emit("peer_left", socket.id);

      // Clean up empty rooms to prevent memory leaks
      if (rooms[code].size === 0) {
        delete rooms[code];
        console.log(`[Room ${code}] Deleted (empty)`);
      }
    }
  });
});

app.get("/", (req, res) => {
  res.send("Synku Server Running");
});

server.listen(port, () => {
  console.log(`Synku relay server active on http://localhost:${port}`);
});
