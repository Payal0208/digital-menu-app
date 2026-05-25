// src/routes/session.routes.js

import express from "express";
import { createSession, getTables } from "../controllers/session.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { allowRoles } from "../middleware/role.middleware.js";

const router = express.Router();

// PUBLIC (QR SCAN)
router.post("/create", createSession);

// ✅ NEW: GET all tables (used by ManageTables in waiter/manager/owner dashboards)
// GET /api/session/tables
router.get(
  "/tables",
  verifyToken,
  allowRoles(1, 2, 3),
  getTables
);

export default router;