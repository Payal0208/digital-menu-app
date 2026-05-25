import express from "express";
import { generateQR, getTables } from "../controllers/qr.controller.js";

const router = express.Router();

// ======================================================
// GENERATE QR
// POST -> http://localhost:5000/api/qr/generate
// ======================================================

router.post("/generate", generateQR);

// ======================================================
// GET ALL TABLES WITH QR
// GET -> http://localhost:5000/api/qr
// ======================================================

router.get("/", getTables);

export default router;