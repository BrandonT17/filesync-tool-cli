const http = require("http");
const socketIO = require("socket.io");
const express = require("express"); // load express library

const app = express(); // create express app
const server = http.createServer(app); // create http server w/ exp
const io = socketIO(server); // initialize socket.io
const port = 3000; // set port to 3000

const rooms = {}; // to store active rooms

// FUNCTION: generate room code of length 4
const generateRoomCode = () =>
  Math.random().toString(36).substring(2, 6).toUpperCase();

// HANDLE CONNECTION
io.on("connection", (socket) => {
  console.log("user connected:" + socket.id);

  // HOST: generate room code and wait
  socket.on("host", () => {
    const code = generateRoomCode();
    rooms[code] = [socket.id]; // create new room w/ socket id
    socket.join(code);
    socket.emit("room_created", code); // send room code to client
    console.log(`Room ${code} created by socket ${socket.id}`);
  });

  socket.on("join", (code) => {
    if (!rooms[code]) {
      socket.emit("error", "room not found");
      return;
    }
    rooms[code].push(socket.id); // add socket to room
    socket.join(code);
    socket.emit("joined_room", code);
    socket.to(code).emit("user_joined", socket.id); // notify that someone joined
    console.log(`Socket ${socket.id} joined room ${code}`);
  });

  socket.on("disconnect", () => {
    console.log("user disconnected:" + socket.id);
  });
});

// BASIC ROUTE
app.get("/", (req, res) => {
  res.send("Welcome. Room code is: " + generateRoomCode());
});

// START SERVER
server.listen(port, () => {
  console.log(`server running at http://localhost:${port}`);
});
