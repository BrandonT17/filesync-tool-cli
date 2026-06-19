const http = require("http");
const socketIO = require("socket.io");
const app = express();
const server = http.createServer(app);
const io = socketIO(server); // initialize socket.io
const port = 3000;

// generate room code of length 4
const generateRoomCode = () =>
  Math.random().toString(36).substring(2, 6).toUpperCase();

app.get("/", (req, res) => {
  res.send("Hello World! Room code is: " + generateRoomCode());
});

io.on("connection", (socket) => {
  console.log("user connected");
});

server.listen(port, () => {
  console.log(`server running at http://localhost:${port}`);
});
