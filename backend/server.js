import app from "./src/app.js";
import dotenv from "dotenv";
import http from "http";
import { initSocket } from "./src/services/socket.service.js";

dotenv.config();

const server = http.createServer(app);

// 🔥 SOCKET INIT
initSocket(server);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log("🚀 Server running on port", PORT);
});