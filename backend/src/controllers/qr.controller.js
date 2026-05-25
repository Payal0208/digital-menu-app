import db from "../config/db.js";
import QRCode from "qrcode";

// ======================================================
// GENERATE QR
// ======================================================

export const generateQR = async (req, res) => {
  try {

    const { table_number, restaurant_id } = req.body;

    // ======================================================
    // VALIDATION
    // ======================================================

    if (!table_number) {
      return res.status(400).json({
        message: "table_number is required"
      });
    }

    if (!restaurant_id) {
      return res.status(400).json({
        message: "restaurant_id is required"
      });
    }

    // ======================================================
    // CHECK TABLE ALREADY EXISTS
    // ======================================================

    const [existing] = await db.execute(
      `
      SELECT *
      FROM tables
      WHERE table_number = ?
      `,
      [table_number]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        message: "Table already exists"
      });
    }

    // ======================================================
    // CREATE QR TOKEN
    // ======================================================

    const qr_token = table_number;

    // ======================================================
    // SAVE TABLE
    // ======================================================

    const [result] = await db.execute(
      `
      INSERT INTO tables
      (restaurant_id, table_number, qr_token)
      VALUES (?, ?, ?)
      `,
      [restaurant_id, table_number, qr_token]
    );

    // ======================================================
    // IMPORTANT FIX
    // USE YOUR LAPTOP IP INSTEAD OF LOCALHOST
    // ======================================================

    const url =
      `http://192.168.1.10:5173/diner/${result.insertId}`;

    // ======================================================
    // GENERATE QR IMAGE
    // ======================================================

    const qrImage =
      await QRCode.toDataURL(url);

    // ======================================================
    // RESPONSE
    // ======================================================

    res.json({
      success: true,
      message: "QR Generated Successfully",
      table_id: result.insertId,
      table_number,
      qr_token,
      qrImage,
      url
    });

  } catch (err) {

    console.log("GENERATE QR ERROR:", err);

    res.status(500).json({
      error: err.message
    });

  }
};

// ======================================================
// GET ALL TABLES
// ======================================================

export const getTables = async (req, res) => {

  try {

    const [tables] = await db.execute(
      `
      SELECT *
      FROM tables
      ORDER BY id DESC
      `
    );

    // ======================================================
    // GENERATE QR FOR EACH TABLE
    // ======================================================

    const tablesWithQR =
      await Promise.all(
        tables.map(async (table) => {

          // ======================================================
          // IMPORTANT FIX
          // USE YOUR LAPTOP IP
          // ======================================================

          const url =
            `http://192.168.1.10:5173/diner/${table.id}`;

          // ======================================================
          // GENERATE QR IMAGE
          // ======================================================

          const qrImage =
            await QRCode.toDataURL(url);

          return {
            ...table,
            qrImage,
            url
          };

        })
      );

    // ======================================================
    // RESPONSE
    // ======================================================

    res.json(tablesWithQR);

  } catch (err) {

    console.log("GET TABLES ERROR:", err);

    res.status(500).json({
      error: err.message
    });

  }

};