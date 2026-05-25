// src/routes/chatbot.routes.js

import express from "express";
import { chatbotSuggest } from "../controllers/chatbot.controller.js";

const router = express.Router();

// ======================================================
// 🤖 DINER CHATBOT (no auth — QR based, like orders)
// POST /api/chatbot/suggest
// ======================================================

router.post("/suggest", chatbotSuggest);

export default router;