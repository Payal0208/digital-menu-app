// src/routes/waiter.routes.js

import express from "express";
import {
  getCalls,
  acknowledgeCall
} from "../controllers/waiter.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { allowRoles } from "../middleware/role.middleware.js";

const router = express.Router();

// GET /api/waiter/calls  → fetch all pending calls (waiter dashboard)
router.get(
  "/calls",
  verifyToken,
  allowRoles(1, 2, 3),
  getCalls
);

// PUT /api/waiter/calls/:id  → acknowledge a call
router.put(
  "/calls/:id",
  verifyToken,
  allowRoles(1, 2, 3),
  acknowledgeCall
);

export default router;