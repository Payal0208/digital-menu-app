import express from "express";

import {
  getRestaurantByQR
} from "../controllers/diner.controller.js";

const router = express.Router();

// ============================================
// DINER QR ENTRY
// ============================================

router.get(
  "/qr/:qrToken",
  getRestaurantByQR
);

export default router;