import { Server } from "socket.io";

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "http://localhost:5173", // frontend (IMPORTANT FIX)
      methods: ["GET", "POST", "PUT", "DELETE"],
      credentials: true
    }
  });

  io.on("connection", (socket) => {
    console.log("🔌 User connected:", socket.id);

    // =========================
    // 📌 JOIN TABLE (CUSTOMER)
    // =========================
    socket.on("join_table", (table_id) => {
      socket.join(`table_${table_id}`);
      console.log(`👤 Customer joined table_${table_id}`);
    });

    // =========================
    // 📌 JOIN WAITER ROOM
    // =========================
    socket.on("join_waiter", () => {
      socket.join("waiters");
      console.log("👨‍🍳 Waiter joined room");
    });

    // =========================
    // 📌 NEW ORDER (REAL-TIME)
    // =========================
    socket.on("new_order", (data) => {
      console.log("🍽 New order received:", data);

      io.to("waiters").emit("order_received", {
        ...data,
        status: "pending"
      });
    });

    // =========================
    // 📌 ORDER STATUS UPDATE
    // =========================
    socket.on("update_status", ({ order_id, table_id, status }) => {
      console.log("📦 Status update:", status);

      // send to waiter
      io.to("waiters").emit("order_status", {
        order_id,
        status
      });

      // send to customer table
      if (table_id) {
        io.to(`table_${table_id}`).emit(
          "order_status_updated",
          {
            order_id,
            status
          }
        );
      }
    });

    // =========================
    // 📌 CALL WAITER
    // =========================
    socket.on("call_waiter", (data) => {
      console.log("🔔 Waiter call:", data);

      io.to("waiters").emit("table_call", {
        table_id: data.table_id,
        message: "Customer is calling waiter"
      });
    });

    socket.on("disconnect", () => {
      console.log("❌ User disconnected:", socket.id);
    });
  });

  return io;
};

// =========================
// EXPORT IO INSTANCE
// =========================
export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};