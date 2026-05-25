import express from "express";
import db from "../config/db.js";

const router = express.Router();

console.log("TABLE ROUTES LOADED"); // IMPORTANT DEBUG

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      "SELECT * FROM tables WHERE id = ?",
      [id]
    );

    console.log("TABLE QUERY RESULT:", rows);

    if (!rows || rows.length === 0) {
      return res.status(404).json({
        message: "Table not found"
      });
    }

    res.json(rows[0]);

  } catch (error) {
    console.log("DB ERROR:", error);
    res.status(500).json({
      message: "Database error"
    });
  }
});

export default router;