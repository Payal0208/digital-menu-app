// src/controllers/session.controller.js

import db from "../config/db.js";
import crypto from "crypto";

// ======================================================
// CREATE SESSION FROM QR SCAN
// POST /api/session/create
// Body: { qr_token }
// ======================================================
export const createSession = async (req, res) => {
  try {
    const { qr_token } = req.body;

    // 1. Find table by qr_token
    const [tables] = await db.execute(
      "SELECT * FROM tables WHERE qr_token = ? AND is_active = 1",
      [qr_token]
    );

    if (tables.length === 0) {
      return res.status(404).json({ message: "Invalid QR" });
    }

    const table = tables[0];

    // 2. Check if active session already exists
    const [existing] = await db.execute(
      "SELECT * FROM sessions WHERE table_id=? AND is_active=1",
      [table.id]
    );

    if (existing.length > 0) {
      return res.json({
        message: "Session already exists",
        session_token: existing[0].session_token,
        table_id: table.id,
        table_number: table.table_number
      });
    }

    // 3. Create new session
    const session_token = crypto.randomBytes(32).toString("hex");

    await db.execute(
      "INSERT INTO sessions (table_id, session_token) VALUES (?, ?)",
      [table.id, session_token]
    );

    res.json({
      message: "Session created",
      session_token,
      table_id: table.id,
      table_number: table.table_number
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ======================================================
// GET ALL TABLES WITH ACTIVE ORDER STATUS
// GET /api/session/tables
// Used by: ManageTables (waiter/manager/owner dashboards)
// ======================================================
export const getTables = async (req, res) => {
  try {
    // Fetch all active tables
    const [tables] = await db.execute(
      "SELECT id, table_number, restaurant_id, is_active FROM tables WHERE is_active = 1 ORDER BY table_number ASC"
    );

    res.json(tables);

  } catch (err) {
    console.error("GET TABLES ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};