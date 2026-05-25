// src/controllers/chatbot.controller.js

import Groq from "groq-sdk";
import db from "../config/db.js";

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ======================================================
// 🤖 CHATBOT SUGGEST
// POST /api/chatbot/suggest
// Body: { messages: [{role, content}], table_id }
// ======================================================

export const chatbotSuggest = async (req, res) => {
  try {
    const { messages, table_id } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ message: "messages array is required" });
    }

    // ── Fetch available menu items from DB ──
    const [menuRows] = await db.execute(
      `SELECT id, name, price, discount_percentage, is_veg,
              is_trending, is_recommended, description
       FROM menu_items
       WHERE is_available = 1
       ORDER BY name ASC
       LIMIT 100`
    );

    // ── Build menu context string for AI ──
    const menuContext = menuRows.map((d) => {
      const tags = [];
      if (d.is_veg === 1) tags.push("veg");
      if (d.is_veg === 0) tags.push("non-veg");
      if (d.is_trending === 1)    tags.push("trending");
      if (d.is_recommended === 1) tags.push("recommended");

      const finalPrice =
        d.discount_percentage > 0
          ? Math.round(d.price - (d.price * d.discount_percentage) / 100)
          : d.price;

      return `ID:${d.id} | ${d.name} | ₹${finalPrice} | ${tags.join(", ")}`;
    }).join("\n");

    const systemPrompt = `You are a friendly AI food assistant for a restaurant. Help diners choose dishes based on their preferences.

RESTAURANT MENU (use ONLY these items when suggesting):
${menuContext}

RULES:
1. Suggest 2-4 dishes that best match what the user wants.
2. Always respond with valid JSON only — no markdown, no extra text, no backticks.
3. JSON format: {"reply": "your friendly message here", "dish_ids": [id1, id2, id3]}
4. dish_ids must be real integer IDs from the menu above.
5. If the user asks something not food-related, set dish_ids to [] and reply normally.
6. Keep reply short, warm and helpful (1-2 sentences max).
7. Mention dish names naturally in your reply.`;

    // ── Call Groq API ──
    const response = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      max_tokens: 1000,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages,
      ],
    });

    const rawText = response.choices?.[0]?.message?.content || "";

    // ── Parse JSON response ──
    let parsed;
    try {
      const clean = rawText.replace(/```json|```/g, "").trim();
      parsed = JSON.parse(clean);
    } catch {
      parsed = {
        reply: rawText || "Sorry, I had trouble understanding. Could you rephrase that?",
        dish_ids: [],
      };
    }

    // ── Fetch full dish details for suggested IDs ──
    let dishes = [];
    if (Array.isArray(parsed.dish_ids) && parsed.dish_ids.length > 0) {
      const placeholders = parsed.dish_ids.map(() => "?").join(", ");
      const [dishRows] = await db.execute(
        `SELECT id, name, price, discount_percentage, is_veg,
                description, image_url, is_trending, is_recommended
         FROM menu_items
         WHERE id IN (${placeholders}) AND is_available = 1`,
        parsed.dish_ids
      );
      dishes = dishRows;
    }

    res.json({
      success: true,
      reply: parsed.reply || "",
      dishes,
    });

  } catch (err) {
    console.error("CHATBOT ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};