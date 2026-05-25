// src/routes/order.routes.js

import express from "express";

import {
  placeOrder,
  placeOrderDirect,
  getOrdersByTable,
  getOrders,
  updateOrderStatus
} from "../controllers/order.controller.js";

import { verifyToken } from "../middleware/auth.middleware.js";
import { allowRoles } from "../middleware/role.middleware.js";

const router = express.Router();


// ======================================================
// 🍽️ DINER ROUTES (no auth - QR based)
// ======================================================

// POST /api/orders/direct  → place order from diner menu
// Body: { table_id, note, items: [{ menu_id, quantity, price, discount_percentage }] }
router.post(
  "/direct",
  placeOrderDirect
);

// GET /api/orders/table/:tableId  → get all orders for a table (diner tracking)
router.get(
  "/table/:tableId",
  getOrdersByTable
);


// ======================================================
// 🔐 SESSION BASED (original flow - kept unchanged)
// ======================================================

// POST /api/orders/place  → place order via session token
router.post(
  "/place",
  placeOrder
);


// ======================================================
// 🔐 ADMIN / WAITER / MANAGER ROUTES
// ======================================================

// GET /api/orders  → get all orders (waiter/manager/owner dashboard)
router.get(
  "/",
  verifyToken,
  allowRoles(1, 2, 3),
  getOrders
);

// PUT /api/orders/:id  → update order status
router.put(
  "/:id",
  verifyToken,
  allowRoles(1, 2, 3),
  updateOrderStatus
);


export default router;