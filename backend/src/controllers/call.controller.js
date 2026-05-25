import db from "../config/db.js";
import { getIO } from "../services/socket.service.js";


// ======================================================
// 📞 CALL WAITER DIRECT
// POST /api/call/direct
// Body: { table_id }
// ======================================================
export const callWaiterDirect = async (req, res) => {

  try {

    const { table_id } = req.body;

    // VALIDATION
    if (!table_id) {

      return res.status(400).json({
        message: "table_id is required"
      });

    }

    // CHECK TABLE EXISTS
    const [tables] = await db.execute(
      `
      SELECT
      id,
      table_number
      FROM tables
      WHERE id=?
      `,
      [table_id]
    );

    if (tables.length === 0) {

      return res.status(404).json({
        message: "Table not found"
      });

    }

    const table = tables[0];

    // INSERT WAITER CALL
    const [result] = await db.execute(
      `
      INSERT INTO waiter_calls
      (table_id, status)
      VALUES (?, ?)
      `,
      [
        table_id,
        "PENDING"
      ]
    );

    // SOCKET EMIT
    const io = getIO();

    io.to("waiters").emit(
      "table_call",
      {
        call_id: result.insertId,
        table_id,
        table_number: table.table_number,
        status: "PENDING",
        message: `Table ${table.table_number} is calling waiter`
      }
    );

    res.json({
      success: true,
      message: "Waiter called successfully"
    });

  } catch (err) {

    console.log("CALL WAITER ERROR:", err);

    res.status(500).json({
      error: err.message
    });

  }

};


// ======================================================
// 📞 GET ALL CALLS
// GET /api/waiter/calls
// ======================================================
export const getCalls = async (req, res) => {

  try {

    const [calls] = await db.execute(
      `
      SELECT
      wc.*,
      t.table_number
      FROM waiter_calls wc
      JOIN tables t
      ON wc.table_id = t.id
      ORDER BY wc.created_at DESC
      `
    );

    res.json(calls);

  } catch (err) {

    console.log("GET CALLS ERROR:", err);

    res.status(500).json({
      error: err.message
    });

  }

};


// ======================================================
// 📞 ACKNOWLEDGE CALL
// PUT /api/waiter/calls/:id
// ======================================================
export const acknowledgeCall = async (req, res) => {

  try {

    const { id } = req.params;

    await db.execute(
      `
      UPDATE waiter_calls
      SET status='ACKNOWLEDGED'
      WHERE id=?
      `,
      [id]
    );

    res.json({
      success: true,
      message: "Call acknowledged successfully"
    });

  } catch (err) {

    console.log("ACKNOWLEDGE CALL ERROR:", err);

    res.status(500).json({
      error: err.message
    });

  }

};