// src/pages/diner/DinerChatbot.jsx

import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, ShoppingCart, Sparkles, ChefHat, Plus, Check } from "lucide-react";
import axios from "../../api/axios";
import DinerTabBar from "../../components/diner/DinerTabBar";

// ============================================================
// CART HELPERS
// ============================================================

const getCart = () => {
  try { return JSON.parse(sessionStorage.getItem("dinerCart") || "[]"); }
  catch { return []; }
};

const saveCart = (cart) => sessionStorage.setItem("dinerCart", JSON.stringify(cart));

const addToCart = (cart, dish) => {
  const idx = cart.findIndex((i) => i.id === dish.id);
  if (idx > -1) {
    const updated = [...cart];
    updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
    return updated;
  }
  return [...cart, { ...dish, quantity: 1 }];
};

// ============================================================
// QUICK SUGGESTION CHIPS
// ============================================================

const QUICK_CHIPS = [
  { label: "🌶️ Spicy dishes",    prompt: "I want something spicy" },
  { label: "🥗 Light & healthy",  prompt: "Something light and healthy" },
  { label: "🍛 Comfort food",     prompt: "I want hearty comfort food" },
  { label: "🌱 Veg options",      prompt: "Show me vegetarian dishes" },
  { label: "🍗 Non-veg specials", prompt: "What non-veg dishes do you have?" },
  { label: "🍮 Desserts",         prompt: "I want something sweet for dessert" },
];

// ============================================================
// DISH CARD inside chat
// ============================================================

const DishCard = ({ dish, onAdd }) => {
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    onAdd(dish);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const finalPrice =
    dish.discount_percentage > 0
      ? dish.price - (dish.price * dish.discount_percentage) / 100
      : dish.price;

  const imageUrl = dish.image_url || dish.image || dish.imageUrl || null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 bg-white border border-gray-100 rounded-2xl p-3 shadow-sm"
    >
      {/* Dish image */}
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={dish.name}
          className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
          onError={(e) => { e.currentTarget.style.display = "none"; }}
        />
      ) : (
        <div className="w-16 h-16 rounded-xl bg-orange-50 flex items-center justify-center flex-shrink-0">
          <ChefHat size={22} className="text-orange-300" />
        </div>
      )}

      {/* Info */}
      <div className="flex-1 min-w-0">
        {/* Veg/Non-veg dot */}
        <div className="flex items-center gap-1.5 mb-0.5">
          <span
            className="w-2.5 h-2.5 rounded-sm border flex-shrink-0"
            style={{
              borderColor: dish.is_veg ? "#3daf6f" : "#d94f4f",
              backgroundColor: dish.is_veg ? "#3daf6f" : "#d94f4f",
            }}
          />
          <p className="text-gray-800 text-sm font-bold truncate">{dish.name}</p>
        </div>

        {dish.description && (
          <p className="text-gray-400 text-[11px] leading-tight line-clamp-1 mb-1">
            {dish.description}
          </p>
        )}

        <div className="flex items-center gap-2">
          <p className="text-orange-500 font-black text-sm">
            ₹{Math.round(finalPrice)}
          </p>
          {dish.discount_percentage > 0 && (
            <>
              <p className="text-gray-300 text-xs line-through">₹{dish.price}</p>
              <span className="text-[10px] bg-green-50 text-green-600 font-bold px-1.5 py-0.5 rounded-full">
                {dish.discount_percentage}% off
              </span>
            </>
          )}
        </div>
      </div>

      {/* Add button */}
      <motion.button
        whileTap={{ scale: 0.92 }}
        onClick={handleAdd}
        className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
          added ? "bg-green-500 text-white" : "bg-orange-500 text-white"
        }`}
      >
        <AnimatePresence mode="wait">
          {added ? (
            <motion.span key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
              <Check size={16} />
            </motion.span>
          ) : (
            <motion.span key="plus" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
              <Plus size={16} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </motion.div>
  );
};

// ============================================================
// MESSAGE BUBBLE
// ============================================================

const MessageBubble = ({ msg, onAddToCart }) => {
  const isUser = msg.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-2 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center flex-shrink-0 mt-1 shadow-sm">
          <Bot size={15} className="text-white" />
        </div>
      )}

      <div className={`flex flex-col gap-2 max-w-[85%] ${isUser ? "items-end" : "items-start"}`}>
        {/* Text bubble */}
        {msg.text && (
          <div
            className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
              isUser
                ? "bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-tr-sm"
                : "bg-white border border-gray-100 text-gray-700 rounded-tl-sm shadow-sm"
            }`}
          >
            {msg.text}
          </div>
        )}

        {/* Dish cards */}
        {msg.dishes && msg.dishes.length > 0 && (
          <div className="w-full space-y-2">
            {msg.dishes.map((dish) => (
              <DishCard key={dish.id} dish={dish} onAdd={onAddToCart} />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ============================================================
// TYPING INDICATOR
// ============================================================

const TypingIndicator = () => (
  <div className="flex gap-2">
    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center flex-shrink-0 shadow-sm">
      <Bot size={15} className="text-white" />
    </div>
    <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
      <div className="flex gap-1 items-center">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-2 h-2 bg-orange-300 rounded-full"
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }}
          />
        ))}
      </div>
    </div>
  </div>
);

// ============================================================
// CART TOAST
// ============================================================

const CartToast = ({ show, count, onViewCart }) => (
  <AnimatePresence>
    {show && (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white px-4 py-2.5 rounded-full shadow-lg flex items-center gap-3 text-sm font-bold whitespace-nowrap"
      >
        <ShoppingCart size={15} className="text-orange-400" />
        <span>Added · {count} item{count !== 1 ? "s" : ""}</span>
        {/* ✅ FIX: navigates to /cart not /orders */}
        <button
          onClick={onViewCart}
          className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-black px-3 py-1 rounded-full transition-colors"
        >
          View Cart →
        </button>
      </motion.div>
    )}
  </AnimatePresence>
);

// ============================================================
// MAIN COMPONENT
// ============================================================

const DinerChatbot = () => {
  const { tableId } = useParams();
  const navigate = useNavigate();
  const tableName = sessionStorage.getItem("tableName") || `Table ${tableId}`;

  // Chat state
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "bot",
      text: "Hi! I'm your AI food assistant 🍽️ Tell me what you're in the mood for — spicy, light, sweet, veg, non-veg — and I'll suggest the perfect dishes from our menu!",
      dishes: [],
    },
  ]);
  const [input, setInput]       = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Cart
  const [cart, setCart]             = useState(getCart);
  const [toastCount, setToastCount] = useState(0);
  const [showToast, setShowToast]   = useState(false);

  const chatEndRef = useRef(null);
  const inputRef   = useRef(null);
  const toastTimer = useRef(null);

  // ── Persist cart ──
  useEffect(() => { saveCart(cart); }, [cart]);

  // ── Scroll to bottom ──
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // ── Add to cart handler ──
  const handleAddToCart = (dish) => {
    setCart((prev) => addToCart(prev, dish));
    const newCount = cart.reduce((s, i) => s + i.quantity, 0) + 1;
    setToastCount(newCount);
    setShowToast(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setShowToast(false), 4000);
  };

  // ✅ FIX: /orders → /cart
  const handleViewCart = () => {
    setShowToast(false);
    navigate(`/diner/${tableId}/cart`);
  };

  // ── Send message ──
  const sendMessage = async (text) => {
    const trimmed = (text || input).trim();
    if (!trimmed || isTyping) return;
    setInput("");

    const userMsg = { id: Date.now(), role: "user", text: trimmed, dishes: [] };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    const history = messages
      .filter((m) => m.text)
      .map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text,
      }));
    history.push({ role: "user", content: trimmed });

    try {
      const res = await axios.post("/chatbot/suggest", {
        messages: history,
        table_id: tableId,
      });

      const { reply, dishes } = res.data;

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "bot",
          text: reply || "",
          dishes: dishes || [],
        },
      ]);
    } catch (err) {
      console.error("Chatbot error:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "bot",
          text: "Oops! Something went wrong. Please try again in a moment.",
          dishes: [],
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const cartItemCount = cart.reduce((s, i) => s + i.quantity, 0);

  // ── MAIN UI ──
  return (
    <div className="min-h-screen bg-[#faf8f5] flex flex-col pb-[62px]">

      {/* ── HEADER ── */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-gray-200/60 px-4 py-4">
        <p className="text-orange-500 text-[10px] font-bold tracking-widest uppercase">{tableName}</p>
        <div className="flex items-center justify-between mt-0.5">
          <h1
            className="text-gray-900 text-xl font-black"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Chef AI
          </h1>

          {/* ✅ FIX: cart badge → navigates to /cart not /orders */}
          {cartItemCount > 0 && (
            <button
              onClick={() => navigate(`/diner/${tableId}/cart`)}
              className="flex items-center gap-1.5 bg-orange-50 border border-orange-100 rounded-full px-3 py-1.5 active:scale-95 transition-transform"
            >
              <ShoppingCart size={13} className="text-orange-500" />
              <span className="text-orange-600 text-xs font-black">{cartItemCount} in cart</span>
            </button>
          )}
        </div>
      </div>

      {/* ── CHAT MESSAGES ── */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            msg={msg}
            onAddToCart={handleAddToCart}
          />
        ))}

        {isTyping && <TypingIndicator />}

        <div ref={chatEndRef} />
      </div>

      {/* ── QUICK CHIPS (show only at start) ── */}
      {messages.length <= 1 && (
        <div className="px-4 pb-2">
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
            <Sparkles size={10} className="text-orange-400" /> Quick suggestions
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip.label}
                onClick={() => sendMessage(chip.prompt)}
                className="text-xs bg-white border border-orange-100 text-orange-600 font-semibold px-3 py-1.5 rounded-full shadow-sm active:scale-95 transition-transform"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── INPUT BAR ── */}
      <div className="bg-white border-t border-gray-100 px-4 py-3 flex items-end gap-3">
        <div className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-2.5 flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 100) + "px";
            }}
            onKeyDown={handleKeyDown}
            placeholder="Tell me what you're craving…"
            rows={1}
            disabled={isTyping}
            className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 resize-none outline-none leading-relaxed disabled:opacity-50"
            style={{ maxHeight: 100 }}
          />
        </div>

        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => sendMessage()}
          disabled={!input.trim() || isTyping}
          className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-200 disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0 transition-opacity"
        >
          <Send size={17} className="text-white" />
        </motion.button>
      </div>

      {/* Cart toast */}
      <CartToast show={showToast} count={toastCount} onViewCart={handleViewCart} />

      <DinerTabBar />
    </div>
  );
};

export default DinerChatbot;