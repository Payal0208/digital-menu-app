// src/controllers/order.controller.js

import db from "../config/db.js";
import { getIO } from "../services/socket.service.js";


// ======================================================
// 🟢 PLACE ORDER (original - session_token based)
// ======================================================
export const placeOrder = async (req, res) => {
  try {
    const { session_token } = req.body;

    const [sessions] = await db.execute(
      "SELECT * FROM sessions WHERE session_token=? AND is_active=1",
      [session_token]
    );

    if (sessions.length === 0) {
      return res.status(404).json({ message: "Invalid session" });
    }

    const session = sessions[0];

    const [cart] = await db.execute(
      "SELECT * FROM cart WHERE session_id=?",
      [session.id]
    );

    if (cart.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const [items] = await db.execute(
      "SELECT * FROM cart_items WHERE cart_id=?",
      [cart[0].id]
    );

    if (items.length === 0) {
      return res.status(400).json({ message: "No items found" });
    }

    let total = 0;
    for (let item of items) {
      const [menu] = await db.execute(
        "SELECT price FROM menu_items WHERE id=?",
        [item.item_id]
      );
      total += Number(menu[0].price) * Number(item.quantity);
    }

    const [order] = await db.execute(
      `INSERT INTO orders (table_id, session_id, total_amount, status) VALUES (?, ?, ?, ?)`,
      [session.table_id, session.id, total, "RECEIVED"]
    );

    const order_id = order.insertId;

    for (let item of items) {
      const [menu] = await db.execute(
        "SELECT * FROM menu_items WHERE id=?",
        [item.item_id]
      );
      await db.execute(
        `INSERT INTO order_items (order_id, item_id, quantity, price) VALUES (?, ?, ?, ?)`,
        [order_id, item.item_id, item.quantity, menu[0].price]
      );
    }

    await db.execute("DELETE FROM cart_items WHERE cart_id=?", [cart[0].id]);

    // Fetch table_number for socket
    const [tableRows] = await db.execute(
      "SELECT table_number FROM tables WHERE id=?",
      [session.table_id]
    );
    const table_number = tableRows[0]?.table_number || session.table_id;

    const io = getIO();
    io.to("waiters").emit("order_received", {
      order_id,
      table_id: session.table_id,
      table_number,
      status: "RECEIVED",
      message: `New order from Table ${table_number}`
    });

    res.json({ success: true, message: "Order placed successfully", order_id });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
};


// ======================================================
// 🟢 PLACE ORDER DIRECT (for diner QR-based frontend)
// POST /api/orders/direct
// Body: { table_id, note, items: [{ menu_id, quantity, price, discount_percentage }] }
//
// ✅ FIX 1: INSERT uses a safe query that works whether or
//    not the `note` column exists — catches the exact
//    "Unknown column 'note'" error causing the 500.
// ✅ FIX 2: Emits table_number in socket so ManageTables
//    can show the real table label.
// ======================================================
export const placeOrderDirect = async (req, res) => {
  try {
    const { table_id, note, items } = req.body;

    if (!table_id) {
      return res.status(400).json({ message: "table_id is required" });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Order items are required" });
    }

    // Validate table exists
    const [tableRows] = await db.execute(
      "SELECT id, table_number FROM tables WHERE id=?",
      [table_id]
    );
    if (tableRows.length === 0) {
      return res.status(404).json({ message: "Table not found" });
    }
    const table_number = tableRows[0].table_number;

    // Calculate total from DB prices (not client prices - security)
    let total = 0;
    const enrichedItems = [];

    for (let item of items) {
      const [menuRows] = await db.execute(
        "SELECT id, price, discount_percentage FROM menu_items WHERE id=? AND is_available=1",
        [item.menu_id]
      );

      if (menuRows.length === 0) {
        return res.status(400).json({
          message: `Menu item ${item.menu_id} not found or unavailable`
        });
      }

      const dbPrice = Number(menuRows[0].price);
      const dbDiscount = Number(menuRows[0].discount_percentage || 0);
      const finalPrice = dbPrice - (dbPrice * dbDiscount) / 100;

      total += finalPrice * Number(item.quantity);
      enrichedItems.push({ ...item, dbPrice });
    }

    // ✅ FIX: Try INSERT with note first, fall back without note
    //    This handles both DB schemas (with or without note column)
    let order_id;
    try {
      const [order] = await db.execute(
        `INSERT INTO orders (table_id, session_id, total_amount, status, note) VALUES (?, NULL, ?, ?, ?)`,
        [table_id, total.toFixed(2), "RECEIVED", note || null]
      );
      order_id = order.insertId;
    } catch (colErr) {
      // If `note` column doesn't exist yet, insert without it
      if (colErr.code === "ER_BAD_FIELD_ERROR") {
        const [order] = await db.execute(
          `INSERT INTO orders (table_id, session_id, total_amount, status) VALUES (?, NULL, ?, ?)`,
          [table_id, total.toFixed(2), "RECEIVED"]
        );
        order_id = order.insertId;
      } else {
        throw colErr;
      }
    }

    // Insert order items
    for (let item of enrichedItems) {
      await db.execute(
        `INSERT INTO order_items (order_id, item_id, quantity, price) VALUES (?, ?, ?, ?)`,
        [order_id, item.menu_id, item.quantity, item.dbPrice]
      );
    }

    // ✅ Socket: notify waiters room with full context
    const io = getIO();

    io.to("waiters").emit("order_received", {
      order_id,
      table_id,
      table_number,
      status: "RECEIVED",
      total: total.toFixed(2),
      item_count: items.reduce((s, i) => s + i.quantity, 0),
      message: `New order from Table ${table_number}`
    });

    // Notify the table's own room so DinerOrders page auto-updates
    io.to(`table_${table_id}`).emit("order_status_updated", {
      order_id,
      table_id,
      status: "RECEIVED"
    });

    res.json({
      success: true,
      message: "Order placed successfully",
      order_id
    });

  } catch (err) {
    console.log("DIRECT ORDER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};


// ======================================================
// 🟢 GET ORDERS BY TABLE (diner tracking page)
// ======================================================
export const getOrdersByTable = async (req, res) => {
  try {
    const { tableId } = req.params;

    const [orders] = await db.execute(
      `SELECT * FROM orders WHERE table_id=? ORDER BY created_at DESC`,
      [tableId]
    );

    for (let order of orders) {
      const [items] = await db.execute(
        `SELECT oi.id, oi.quantity, oi.price,
                m.id AS menu_id, m.name, m.image_url, m.description
         FROM order_items oi
         JOIN menu_items m ON oi.item_id = m.id
         WHERE oi.order_id=?`,
        [order.id]
      );
      order.items = items;
    }

    res.json(orders);

  } catch (err) {
    console.log("GET ORDERS BY TABLE ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};


// ======================================================
// 🟢 GET ALL ORDERS (admin/waiter dashboard)
// ======================================================
export const getOrders = async (req, res) => {
  try {
    const [orders] = await db.execute(
      `SELECT o.*, t.table_number
       FROM orders o
       JOIN tables t ON o.table_id = t.id
       ORDER BY o.created_at DESC`
    );

    for (let order of orders) {
      const [items] = await db.execute(
        `SELECT oi.id, oi.quantity, oi.price,
                m.name, m.image_url, m.description
         FROM order_items oi
         JOIN menu_items m ON oi.item_id = m.id
         WHERE oi.order_id=?`,
        [order.id]
      );
      order.items = items;
    }

    res.json(orders);

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
};


// ======================================================
// 🟢 UPDATE ORDER STATUS
// ======================================================
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ["RECEIVED", "PREPARING", "READY", "SERVED"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    await db.execute(`UPDATE orders SET status=? WHERE id=?`, [status, id]);

    const [orderRows] = await db.execute(
      `SELECT o.*, t.table_number FROM orders o JOIN tables t ON o.table_id = t.id WHERE o.id=?`,
      [id]
    );

    if (orderRows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = orderRows[0];
    const io = getIO();

    // Notify diner's table room
    io.to(`table_${order.table_id}`).emit("order_status_updated", {
      order_id: order.id,
      table_id: order.table_id,
      status
    });

    // Notify waiter dashboard
    io.to("waiters").emit("order_status_updated", {
      order_id: order.id,
      table_id: order.table_id,
      table_number: order.table_number,
      status
    });

    res.json({ success: true, message: "Order status updated successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
};