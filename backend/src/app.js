import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

// ROUTES
import authRoutes from "./routes/auth.routes.js";
import menuRoutes from "./routes/menu.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import sessionRoutes from "./routes/session.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import orderRoutes from "./routes/order.routes.js";
import waiterRoutes from "./routes/waiter.routes.js";
import callRoutes from "./routes/call.routes.js";
import userRoutes from "./routes/user.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import qrRoutes from "./routes/qr.routes.js";
import stockRoutes from "./routes/stock.routes.js";
import tableRoutes from "./routes/table.routes.js";

// 🍽️ DINER
import dinerRoutes from "./routes/diner.routes.js";

// 🤖 CHATBOT
import chatbotRoutes from "./routes/chatbot.routes.js";

const app = express();

// ============================================
// MIDDLEWARE
// ============================================

app.use(cors());
app.use(express.json());

// ============================================
// FIX: STATIC FILES (IMPORTANT FOR IMAGES)
// ============================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 🔥 THIS FIXES IMAGE NOT SHOWING ISSUE
app.use(
  "/uploads",
  express.static(path.join(__dirname, "../uploads"))
);

// ============================================
// ROUTES
// ============================================

app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/session", sessionRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/waiter", waiterRoutes);
app.use("/api/call", callRoutes);
app.use("/api/users", userRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/qr", qrRoutes);
app.use("/api/stock", stockRoutes);

// 🍽️ DINER ROUTES
app.use("/api/diner", dinerRoutes);
app.use("/api/tables", tableRoutes);

// 🤖 CHATBOT ROUTE
app.use("/api/chatbot", chatbotRoutes);

// ============================================
// TEST ROUTE
// ============================================

app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

// ============================================
// 404 HANDLER
// ============================================

app.use((req, res) => {
  console.log("Route not found:", req.method, req.url);
  res.status(404).send("Route not found");
});

export default app;