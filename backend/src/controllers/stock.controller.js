import db from "../config/db.js";

// ======================================================
// GET ALL STOCK ITEMS
// ======================================================

export const getStockItems = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT *
      FROM stock
      ORDER BY id DESC
    `);

    res.json(rows);

  } catch (err) {
    console.error("GET STOCK ERROR:", err);

    res.status(500).json({
      error: err.message
    });
  }
};

// ======================================================
// ADD NEW STOCK ITEM
// ======================================================

export const addStockItem = async (req, res) => {
  try {
    const {
      item_name,
      quantity,
      unit,
      minimum_stock
    } = req.body;

    if (
      !item_name ||
      quantity === undefined ||
      !unit ||
      minimum_stock === undefined
    ) {
      return res.status(400).json({
        error: "All fields are required"
      });
    }

    const [result] = await db.execute(
      `
      INSERT INTO stock
      (
        item_name,
        quantity,
        unit,
        minimum_stock
      )
      VALUES (?, ?, ?, ?)
      `,
      [
        item_name,
        quantity,
        unit,
        minimum_stock
      ]
    );

    res.json({
      success: true,
      message: "Stock item added successfully",
      id: result.insertId
    });

  } catch (err) {
    console.error("ADD STOCK ERROR:", err);

    res.status(500).json({
      error: err.message
    });
  }
};

// ======================================================
// UPDATE STOCK QUANTITY
// ======================================================

export const updateStockQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body;

    const [stock] = await db.execute(
      `
      SELECT quantity
      FROM stock
      WHERE id = ?
      `,
      [id]
    );

    if (stock.length === 0) {
      return res.status(404).json({
        error: "Stock item not found"
      });
    }

    let newQuantity = stock[0].quantity;

    if (action === "increase") {
      newQuantity += 1;
    } else if (action === "decrease") {
      newQuantity = Math.max(0, newQuantity - 1);
    } else {
      return res.status(400).json({
        error: "Invalid action"
      });
    }

    await db.execute(
      `
      UPDATE stock
      SET quantity = ?
      WHERE id = ?
      `,
      [
        newQuantity,
        id
      ]
    );

    // ======================================================
    // AUTO UPDATE MENU AVAILABILITY
    // ======================================================

    await db.execute(
      `
      UPDATE menu_items
      SET is_available = ?
      WHERE id = ?
      `,
      [
        newQuantity > 0 ? 1 : 0,
        id
      ]
    );

    res.json({
      success: true,
      quantity: newQuantity
    });

  } catch (err) {
    console.error("UPDATE STOCK ERROR:", err);

    res.status(500).json({
      error: err.message
    });
  }
};

// ======================================================
// DELETE STOCK ITEM
// ======================================================

export const deleteStockItem = async (req, res) => {
  try {
    const { id } = req.params;

    await db.execute(
      `
      DELETE FROM stock
      WHERE id = ?
      `,
      [id]
    );

    res.json({
      success: true,
      message: "Stock item deleted"
    });

  } catch (err) {
    console.error("DELETE STOCK ERROR:", err);

    res.status(500).json({
      error: err.message
    });
  }
};