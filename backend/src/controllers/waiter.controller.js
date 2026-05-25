// src/controllers/waiter.controller.js

import db from "../config/db.js";
import { getIO } from "../services/socket.service.js";

// ======================================================
// GET ALL PENDING CALLS
// GET /api/waiter/calls
// Used by ManageCalls on waiter/manager/owner dashboards
// ======================================================
export const getCalls = async (req, res) => {
  try {
    const [calls] = await db.execute(
      `SELECT 
         tc.id AS call_id,
         tc.table_id,
         tc.status,
         tc.created_at,
         t.table_number
       FROM table_calls tc
       JOIN tables t ON tc.table_id = t.id
       WHERE tc.status = 'PENDING'
       ORDER BY tc.created_at DESC`
    );

    res.json(calls);
  } catch (err) {
    console.error("GET CALLS ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};


// ======================================================
// ACKNOWLEDGE A CALL
// PUT /api/waiter/calls/:id
// ======================================================
export const acknowledgeCall = async (req, res) => {
  try {
    const { id } = req.params;

    await db.execute(
      "UPDATE table_calls SET status = 'ACKNOWLEDGED' WHERE id = ?",
      [id]
    );

    // Notify all waiters that this call is resolved
    const io = getIO();
    io.to("waiters").emit("call_acknowledged", { call_id: Number(id) });

    res.json({ success: true, message: "Call acknowledged" });
  } catch (err) {
    console.error("ACKNOWLEDGE CALL ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};