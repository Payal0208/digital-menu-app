import express from "express";

import {
  callWaiterDirect,
  getCalls,
  acknowledgeCall
} from "../controllers/call.controller.js";

import { verifyToken } from "../middleware/auth.middleware.js";
import { allowRoles } from "../middleware/role.middleware.js";

const router = express.Router();


// ======================================================
// 🍽️ DINER ROUTE
// ======================================================

// POST /api/call/direct
router.post(
  "/direct",
  callWaiterDirect
);


// ======================================================
// 👨‍🍳 WAITER / MANAGER / OWNER
// ======================================================

// GET /api/waiter/calls
router.get(
  "/calls",
  verifyToken,
  allowRoles(1, 2, 3),
  getCalls
);

// PUT /api/waiter/calls/:id
router.put(
  "/calls/:id",
  verifyToken,
  allowRoles(1, 2, 3),
  acknowledgeCall
);

export default router;