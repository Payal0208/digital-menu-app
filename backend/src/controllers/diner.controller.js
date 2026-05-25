import db from "../config/db.js";

// ============================================
// GET RESTAURANT BY QR TOKEN OR TABLE ID
// ============================================

export const getRestaurantByQR = async (
  req,
  res
) => {

  try {

    const { qrToken } = req.params;

    console.log(
      "QR PARAM:",
      qrToken
    );

    // ============================================
    // GET TABLE + RESTAURANT
    // ============================================

    const [restaurant] =
      await db.query(

        `
        SELECT

          restaurants.id,
          restaurants.name,
          restaurants.address,

          tables.id AS table_id,
          tables.table_number,
          tables.qr_token

        FROM tables

        JOIN restaurants
        ON restaurants.id = tables.restaurant_id

        WHERE
          tables.id = ?
          OR tables.qr_token = ?
          OR tables.table_number = ?
        `,
        [
          qrToken,
          qrToken,
          qrToken
        ]
      );

    console.log(
      "DB RESULT:",
      restaurant
    );

    // ============================================
    // NOT FOUND
    // ============================================

    if (
      restaurant.length === 0
    ) {

      return res.status(404).json({

        success: false,

        message:
          "Restaurant not found"

      });

    }

    // ============================================
    // PREVIEW ITEMS
    // ============================================

    const [previewItems] =
      await db.query(

        `
        SELECT

          id,
          name,
          price,
          image_url,
          is_trending,
          is_recommended

        FROM menu_items

        WHERE is_available = TRUE

        LIMIT 6
        `
      );

    // ============================================
    // RESPONSE
    // ============================================

    res.status(200).json({

      success: true,

      restaurant:
        restaurant[0],

      previewItems

    });

  } catch (error) {

    console.log(
      "QR FETCH ERROR:",
      error
    );

    res.status(500).json({

      success: false,

      message:
        "Server Error"

    });

  }

};