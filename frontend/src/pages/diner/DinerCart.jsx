// src/pages/diner/DinerCart.jsx

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  Bell,
  ChevronRight,
  MessageSquare,
  Tag,
  Sparkles
} from "lucide-react";
import axios from "../../api/axios";
import CartItem from "../../components/diner/CartItem";
import socket from "../../socket/socket";
import DinerTabBar from "../../components/diner/DinerTabBar";

// =========================
// CART HELPERS
// =========================

const getCart = () => {
  try {
    return JSON.parse(sessionStorage.getItem("dinerCart") || "[]");
  } catch {
    return [];
  }
};

const saveCart = (cart) => {
  sessionStorage.setItem("dinerCart", JSON.stringify(cart));
};

const DinerCart = () => {

  const { tableId } = useParams();
  const navigate = useNavigate();

  const numericTableId = sessionStorage.getItem("tableNumericId") || tableId;
  const tableName = sessionStorage.getItem("tableName") || `Table ${tableId}`;

  const [cart, setCart] = useState(getCart);
  const [note, setNote] = useState("");
  const [placing, setPlacing] = useState(false);
  const [callingWaiter, setCallingWaiter] = useState(false);
  const [waiterCalled, setWaiterCalled] = useState(false);

  // =========================
  // SOCKET
  // =========================

  useEffect(() => {
    socket.emit("join_table", numericTableId);

    socket.on("waiter_acknowledged", (data) => {
      console.log("WAITER ACK:", data);
      alert("👨‍🍳 Waiter is coming");
    });

    socket.on("order_status_updated", (data) => {
      console.log("ORDER STATUS:", data);
    });

    return () => {
      socket.off("waiter_acknowledged");
      socket.off("order_status_updated");
    };
  }, [numericTableId]);

  // =========================
  // SAVE CART
  // =========================

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  // =========================
  // CART FUNCTIONS
  // =========================

  const increase = (id) => {
    setCart((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 1 } : i))
    );
  };

  const decrease = (id) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const remove = (id) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  // =========================
  // PRICE CALCULATION
  // =========================

  const subtotal = cart.reduce((sum, i) => {
    const disc = Number(i.discount_percentage || 0);
    const price = Number(i.price);
    const final = price - (price * disc) / 100;
    return sum + final * i.quantity;
  }, 0);

  const savings = cart.reduce((sum, i) => {
    const disc = Number(i.discount_percentage || 0);
    const price = Number(i.price);
    return sum + (price * disc / 100) * i.quantity;
  }, 0);

  // =========================
  // CALL WAITER
  // =========================

  const callWaiter = async () => {
    setCallingWaiter(true);
    try {
      await axios.post("/call/direct", {
        table_id: Number(numericTableId),
        reason: "assistance"
      });
      socket.emit("call_waiter", { table_id: numericTableId });
      setWaiterCalled(true);
      alert("🔔 Waiter has been called");
    } catch (err) {
      console.error(err);
      alert("Failed to call waiter");
    } finally {
      setCallingWaiter(false);
    }
  };

  // =========================
  // PLACE ORDER
  // =========================

  const placeOrder = async () => {
    if (cart.length === 0) return;
    setPlacing(true);
    try {
      const payload = {
        table_id: Number(numericTableId),
        note,
        items: cart.map((i) => ({ menu_id: i.id, quantity: i.quantity }))
      };
      console.log("ORDER PAYLOAD:", payload);
      const res = await axios.post("/orders/direct", payload);
      console.log("ORDER SUCCESS:", res.data);
      sessionStorage.removeItem("dinerCart");
      navigate(`/diner/${tableId}/orders`);
    } catch (err) {
      console.error("PLACE ORDER ERROR:", err);
      alert(err?.response?.data?.message || "Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] pb-[200px]">

      {/* HEADER */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-gray-200/60 px-4 py-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <p className="text-orange-500 text-[10px] font-bold tracking-widest uppercase">{tableName}</p>
            <h1
              className="text-gray-900 text-xl font-black"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Your Cart
            </h1>
          </div>
          <div className="bg-orange-500 text-white text-xs font-black px-3 py-1.5 rounded-full shadow-sm shadow-orange-200">
            {cart.reduce((s, i) => s + i.quantity, 0)} items
          </div>
        </div>
      </div>

      <div className="px-4 pt-5 space-y-3">

        {/* EMPTY STATE */}
        {cart.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-gray-300">
            <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mb-4">
              <ShoppingBag size={36} className="text-gray-300" />
            </div>
            <p className="text-lg font-bold text-gray-400">Your cart is empty</p>
            <p className="text-sm text-gray-300 mt-1">Add delicious items from our menu</p>
            <button
              onClick={() => navigate(-1)}
              className="mt-5 bg-red-500 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-md shadow-red-200"
            >
              Browse Menu →
            </button>
          </div>
        )}

        {/* CART ITEMS */}
        <AnimatePresence>
          {cart.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onIncrease={increase}
              onDecrease={decrease}
              onRemove={remove}
            />
          ))}
        </AnimatePresence>

        {cart.length > 0 && (
          <>
            {/* SAVINGS BANNER */}
            {savings > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-green-50 border border-green-200 rounded-2xl px-4 py-3 flex items-center gap-3"
              >
                <Tag size={16} className="text-green-500" />
                <p className="text-green-600 text-sm font-bold">
                  You're saving ₹{savings.toFixed(0)} on this order! 🎉
                </p>
              </motion.div>
            )}

            {/* SPECIAL INSTRUCTIONS */}
            <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare size={16} className="text-red-500" />
                <p className="text-gray-700 text-sm font-bold">Special Instructions</p>
              </div>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Any allergies, preferences or special requests..."
                className="w-full bg-gray-50 rounded-xl text-gray-700 text-sm outline-none placeholder:text-gray-300 resize-none p-3 border border-gray-100 focus:border-red-300 transition-colors"
              />
            </div>

            {/* BILL SUMMARY */}
            <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={16} className="text-amber-500" />
                <h3 className="text-gray-900 font-black text-base">Bill Summary</h3>
              </div>

              {cart.map((i) => {
                const disc = Number(i.discount_percentage || 0);
                const price = Number(i.price);
                const final = price - (price * disc) / 100;
                return (
                  <div key={i.id} className="flex items-center justify-between">
                    <p className="text-gray-500 text-sm">
                      {i.name}
                      <span className="text-gray-300"> × {i.quantity}</span>
                    </p>
                    <p className="text-gray-700 text-sm font-semibold">
                      ₹{(final * i.quantity).toFixed(0)}
                    </p>
                  </div>
                );
              })}

              <div className="border-t border-gray-100 pt-3 space-y-2">
                {savings > 0 && (
                  <div className="flex items-center justify-between">
                    <p className="text-green-500 text-sm font-semibold">Discount Savings</p>
                    <p className="text-green-500 text-sm font-bold">−₹{savings.toFixed(0)}</p>
                  </div>
                )}
                <div className="flex items-center justify-between bg-gray-50 rounded-xl px-3 py-2">
                  <p className="text-gray-900 font-black text-base">Total</p>
                  <p className="text-red-500 font-black text-xl">₹{subtotal.toFixed(0)}</p>
                </div>
              </div>
            </div>

            {/* CALL WAITER */}
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={callWaiter}
              disabled={callingWaiter}
              className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-sm border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 shadow-sm transition-colors"
            >
              <Bell size={18} className="text-red-500" />
              {callingWaiter ? "Calling..." : waiterCalled ? "✅ Waiter Called" : "Call Waiter"}
            </motion.button>
          </>
        )}
      </div>

      {/* PLACE ORDER + TAB BAR — stacked at bottom */}
      {/* PLACE ORDER — floats above tab bar */}
{cart.length > 0 && (
  <div className="fixed bottom-[62px] left-0 right-0 z-40 px-4 py-3 bg-white/95 backdrop-blur-xl border-t border-gray-200">
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={placeOrder}
      disabled={placing}
      className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 shadow-xl shadow-orange-200 transition-all disabled:opacity-60"
    >
      {placing ? (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 0.8 }}
          className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
        />
      ) : (
        <>
          Place Order — ₹{subtotal.toFixed(0)}
          <ChevronRight size={20} />
        </>
      )}
    </motion.button>
  </div>
)}

{/* TAB BAR — always rendered once */}
<DinerTabBar />
    </div>
  );
};

export default DinerCart;