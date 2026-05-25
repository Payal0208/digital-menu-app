// src/controllers/menu.controller.js

import db from "../config/db.js";

// ======================================================
// HELPER: normalize image_url
// ======================================================
const normalizeImageUrl = (url) => {
  if (!url) return null;
  if (url.startsWith("/uploads/")) return url;
  if (url.startsWith("uploads/")) return `/${url}`;
  try {
    const parsed = new URL(url);
    return parsed.pathname;
  } catch {
    return `/${url}`;
  }
};

// ======================================================
// HELPER: convert empty string / undefined to null
// for INT / DECIMAL columns so MySQL strict mode
// doesn't throw ER_TRUNCATED_WRONG_VALUE_FOR_FIELD
// ======================================================
const toIntOrNull = (val) => {
  if (val === "" || val === undefined || val === null) return null;
  const n = parseInt(val, 10);
  return isNaN(n) ? null : n;
};

const toFloatOrNull = (val) => {
  if (val === "" || val === undefined || val === null) return null;
  const n = parseFloat(val);
  return isNaN(n) ? null : n;
};

const toBool = (val) =>
  val === true || val === 1 || val === "true" || val === "1" ? 1 : 0;

// ======================================================
// CREATE MENU ITEM
// ======================================================
export const createMenuItem = async (req, res) => {
  try {
    const data = req.body;

    let image_url = null;
    if (req.file) {
      image_url = `/uploads/${req.file.filename}`;
    }

    let is_available = 1;
    if (data.is_available !== undefined) {
      is_available = toBool(data.is_available);
    }

    const [result] = await db.execute(
      `INSERT INTO menu_items
      (
        category_id,
        name,
        description,
        price,
        is_veg,
        taste_profile,
        nutrition_calories,
        nutrition_protein,
        nutrition_carbs,
        nutrition_fat,
        allergens,
        spice_level,
        portion_size,
        prep_time,
        is_trending,
        is_recommended,
        image_url,
        is_available
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        toIntOrNull(data.category_id),
        data.name,
        data.description,
        toFloatOrNull(data.price),
        toBool(data.is_veg),
        data.taste_profile      || null,
        toIntOrNull(data.nutrition_calories),
        toFloatOrNull(data.nutrition_protein),
        toFloatOrNull(data.nutrition_carbs),
        toFloatOrNull(data.nutrition_fat),
        data.allergens          || null,
        toIntOrNull(data.spice_level),
        data.portion_size       || null,
        toIntOrNull(data.prep_time),
        toBool(data.is_trending),
        toBool(data.is_recommended),
        image_url,
        is_available,
      ]
    );

    res.json({
      success: true,
      message: "Dish created successfully",
      id: result.insertId,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
};

// ======================================================
// GET MENU
// ======================================================
export const getMenu = async (req, res) => {
  try {
    const [items] = await db.execute(`
      SELECT
        m.*,
        c.name AS category_name
      FROM menu_items m
      JOIN categories c ON m.category_id = c.id
      ORDER BY m.id DESC
    `);

    const normalized = items.map((item) => ({
      ...item,
      image_url: normalizeImageUrl(item.image_url),
    }));

    res.json(normalized);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
};

// ======================================================
// GET SINGLE ITEM
// ======================================================
export const getMenuItem = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.execute(
      `SELECT * FROM menu_items WHERE id=?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Menu item not found" });
    }

    const item = {
      ...rows[0],
      image_url: normalizeImageUrl(rows[0].image_url),
    };

    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ======================================================
// UPDATE ITEM
// Handles ALL fields + optional new image upload.
// Empty strings for numeric columns are coerced to null
// so MySQL strict mode never throws.
// ======================================================
export const updateMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    const values = [
      toIntOrNull(data.category_id),
      data.name,
      data.description,
      toFloatOrNull(data.price),
      toBool(data.is_veg),
      data.taste_profile      || null,
      toIntOrNull(data.nutrition_calories),
      toFloatOrNull(data.nutrition_protein),
      toFloatOrNull(data.nutrition_carbs),
      toFloatOrNull(data.nutrition_fat),
      data.allergens          || null,
      toIntOrNull(data.spice_level),      // ← was crashing with '' before
      data.portion_size       || null,
      toIntOrNull(data.prep_time),
      toBool(data.is_trending),
      toBool(data.is_recommended),
      toBool(data.is_available),
    ];

    if (req.file) {
      // New image uploaded — include image_url in update
      const image_url = `/uploads/${req.file.filename}`;
      await db.execute(
        `UPDATE menu_items
         SET
           category_id        = ?,
           name               = ?,
           description        = ?,
           price              = ?,
           is_veg             = ?,
           taste_profile      = ?,
           nutrition_calories = ?,
           nutrition_protein  = ?,
           nutrition_carbs    = ?,
           nutrition_fat      = ?,
           allergens          = ?,
           spice_level        = ?,
           portion_size       = ?,
           prep_time          = ?,
           is_trending        = ?,
           is_recommended     = ?,
           is_available       = ?,
           image_url          = ?
         WHERE id = ?`,
        [...values, image_url, id]
      );
    } else {
      // No new image — leave image_url untouched
      await db.execute(
        `UPDATE menu_items
         SET
           category_id        = ?,
           name               = ?,
           description        = ?,
           price              = ?,
           is_veg             = ?,
           taste_profile      = ?,
           nutrition_calories = ?,
           nutrition_protein  = ?,
           nutrition_carbs    = ?,
           nutrition_fat      = ?,
           allergens          = ?,
           spice_level        = ?,
           portion_size       = ?,
           prep_time          = ?,
           is_trending        = ?,
           is_recommended     = ?,
           is_available       = ?
         WHERE id = ?`,
        [...values, id]
      );
    }

    res.json({ success: true, message: "Menu item updated" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
};

// ======================================================
// TOGGLE AVAILABILITY
// ======================================================
export const toggleAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_available } = req.body;

    const value = toBool(is_available);

    await db.execute(
      `UPDATE menu_items SET is_available=? WHERE id=?`,
      [value, id]
    );

    res.json({ success: true, message: "Availability updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ======================================================
// APPLY DISCOUNT
// ======================================================
export const applyDiscount = async (req, res) => {
  try {
    const { id } = req.params;
    const { discount_percentage } = req.body;

    await db.execute(
      `UPDATE menu_items SET discount_percentage=? WHERE id=?`,
      [discount_percentage, id]
    );

    res.json({ success: true, message: "Discount applied" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ======================================================
// DELETE ITEM
// ======================================================
export const deleteMenuItem = async (req, res) => {
  try {
    const { id } = req.params;

    await db.execute(`DELETE FROM cart_items WHERE item_id=?`, [id]);
    await db.execute(`DELETE FROM order_items WHERE item_id=?`, [id]);
    await db.execute(`DELETE FROM menu_items WHERE id=?`, [id]);

    res.json({ success: true, message: "Dish deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};