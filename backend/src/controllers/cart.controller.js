import db from "../config/db.js";

// 🟢 GET OR CREATE CART
const getOrCreateCart = async (session_id) => {
  const [cart] = await db.execute(
    "SELECT * FROM cart WHERE session_id=?",
    [session_id]
  );

  if (cart.length > 0) return cart[0];

  const [newCart] = await db.execute(
    "INSERT INTO cart (session_id) VALUES (?)",
    [session_id]
  );

  return { id: newCart.insertId };
};

// 🟢 ADD TO CART
export const addToCart = async (req, res) => {
  try {
    const { session_token, item_id, quantity } = req.body;

    // 1. get session
    const [sessions] = await db.execute(
      "SELECT * FROM sessions WHERE session_token=? AND is_active=1",
      [session_token]
    );

    if (sessions.length === 0) {
      return res.status(404).json({ message: "Invalid session" });
    }

    const session = sessions[0];

    // 2. get/create cart
    const cart = await getOrCreateCart(session.id);

    // 3. check if item already exists
    const [existing] = await db.execute(
      "SELECT * FROM cart_items WHERE cart_id=? AND item_id=?",
      [cart.id, item_id]
    );

    if (existing.length > 0) {
      await db.execute(
        "UPDATE cart_items SET quantity = quantity + ? WHERE id=?",
        [quantity, existing[0].id]
      );
    } else {
      await db.execute(
        "INSERT INTO cart_items (cart_id, item_id, quantity) VALUES (?, ?, ?)",
        [cart.id, item_id, quantity]
      );
    }

    res.json({ message: "Item added to cart" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🟢 GET CART
export const getCart = async (req, res) => {
  try {
    const { session_token } = req.query;

    const [sessions] = await db.execute(
      "SELECT * FROM sessions WHERE session_token=?",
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
      return res.json([]);
    }

    const [items] = await db.execute(`
      SELECT ci.id, ci.quantity, m.name, m.price
      FROM cart_items ci
      JOIN menu_items m ON ci.item_id = m.id
      WHERE ci.cart_id=?
    `, [cart[0].id]);

    res.json(items);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🟢 REMOVE ITEM
export const removeFromCart = async (req, res) => {
  try {
    const { cart_item_id } = req.params;

    await db.execute(
      "DELETE FROM cart_items WHERE id=?",
      [cart_item_id]
    );

    res.json({ message: "Item removed" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🟢 UPDATE QUANTITY
export const updateCart = async (req, res) => {
  try {
    const { cart_item_id } = req.params;
    const { quantity } = req.body;

    await db.execute(
      "UPDATE cart_items SET quantity=? WHERE id=?",
      [quantity, cart_item_id]
    );

    res.json({ message: "Cart updated" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};