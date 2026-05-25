// src/controllers/category.controller.js

import db from "../config/db.js";

const VALID_DIET_TYPES = [
  "all",
  "veg",
  "nonveg",
  "egg",
];

const VALID_CATEGORY_TYPES = [
  "dine",
  "bar",
];

// ============================================
// CREATE CATEGORY
// ============================================

export const createCategory = async (
  req,
  res
) => {
  try {
    const {
      name,
      restaurant_id,
      category_type,
      diet_type,
    } = req.body;

    // Validation
    if (!name || !restaurant_id) {
      return res.status(400).json({
        error:
          "Name and restaurant_id are required",
      });
    }

    const type =
      VALID_CATEGORY_TYPES.includes(
        category_type
      )
        ? category_type
        : "dine";

    const diet =
      VALID_DIET_TYPES.includes(
        diet_type
      )
        ? diet_type
        : "all";

    const [result] = await db.execute(
      `
      INSERT INTO categories
      (
        name,
        restaurant_id,
        category_type,
        diet_type
      )
      VALUES (?, ?, ?, ?)
      `,
      [
        name,
        restaurant_id,
        type,
        diet,
      ]
    );

    res.status(201).json({
      success: true,
      message:
        "Category created successfully",
      id: result.insertId,
    });
  } catch (err) {
    console.error(
      "Create Category Error:",
      err
    );

    res.status(500).json({
      error:
        "Failed to create category",
    });
  }
};

// ============================================
// GET ALL CATEGORIES
// FILTER SUPPORT
// ============================================

export const getCategories = async (
  req,
  res
) => {
  try {
    const {
      type,
      diet,
      restaurant_id,
    } = req.query;

    let query =
      "SELECT * FROM categories WHERE 1=1";

    const params = [];

    // Filter by restaurant
    if (restaurant_id) {
      query +=
        " AND restaurant_id=?";
      params.push(restaurant_id);
    }

    // Filter by type
    if (
      type &&
      VALID_CATEGORY_TYPES.includes(
        type
      )
    ) {
      query +=
        " AND category_type=?";
      params.push(type);
    }

    // Filter by diet
    if (
      diet &&
      VALID_DIET_TYPES.includes(
        diet
      )
    ) {
      query +=
        " AND diet_type=?";
      params.push(diet);
    }

    query +=
      " ORDER BY category_type, name";

    const [rows] =
      await db.execute(
        query,
        params
      );

    res.status(200).json(rows);
  } catch (err) {
    console.error(
      "Get Categories Error:",
      err
    );

    res.status(500).json({
      error:
        "Failed to fetch categories",
    });
  }
};

// ============================================
// UPDATE CATEGORY
// ============================================

export const updateCategory = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const {
      name,
      restaurant_id,
      category_type,
      diet_type,
    } = req.body;

    const type =
      VALID_CATEGORY_TYPES.includes(
        category_type
      )
        ? category_type
        : "dine";

    const diet =
      VALID_DIET_TYPES.includes(
        diet_type
      )
        ? diet_type
        : "all";

    const [existing] =
      await db.execute(
        `
        SELECT * FROM categories
        WHERE id=?
        `,
        [id]
      );

    if (
      existing.length === 0
    ) {
      return res.status(404).json({
        error:
          "Category not found",
      });
    }

    await db.execute(
      `
      UPDATE categories
      SET
      name=?,
      restaurant_id=?,
      category_type=?,
      diet_type=?
      WHERE id=?
      `,
      [
        name,
        restaurant_id,
        type,
        diet,
        id,
      ]
    );

    res.status(200).json({
      success: true,
      message:
        "Category updated successfully",
    });
  } catch (err) {
    console.error(
      "Update Category Error:",
      err
    );

    res.status(500).json({
      error:
        "Failed to update category",
    });
  }
};

// ============================================
// DELETE CATEGORY
// ============================================

export const deleteCategory = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    // Check menu items exist
    const [menuItems] =
      await db.execute(
        `
        SELECT id
        FROM menu_items
        WHERE category_id=?
        `,
        [id]
      );

    if (
      menuItems.length > 0
    ) {
      return res.status(400).json({
        error:
          "Cannot delete category. Menu items exist.",
      });
    }

    const [result] =
      await db.execute(
        `
        DELETE FROM categories
        WHERE id=?
        `,
        [id]
      );

    if (
      result.affectedRows === 0
    ) {
      return res.status(404).json({
        error:
          "Category not found",
      });
    }

    res.status(200).json({
      success: true,
      message:
        "Category deleted successfully",
    });
  } catch (err) {
    console.error(
      "Delete Category Error:",
      err
    );

    res.status(500).json({
      error:
        "Failed to delete category",
    });
  }
};