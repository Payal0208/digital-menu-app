// src/pages/diner/DinerOrders.jsx
// ✅ FIXED:
//   1. callWaiter → POST /call/direct (correct endpoint)
//   2. STATUS_CONFIG keys uppercase to match backend
//   3. Socket for real-time status updates
//   4. SERVED orders auto-disappear after 2.5 minutes

import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { io } from "socket.io-client";
import {
  Clock,
  CheckCircle,
  ChefHat,
  Truck,
  RefreshCw,
  Bell,
  Plus,
  ShoppingBag
} from "lucide-react";
import axios from "../../api/axios";
import DinerTabBar from "../../components/diner/DinerTabBar";

// -------------------------------------------------------
// Socket (module-level so it's created once)
// -------------------------------------------------------
const socket = io("http://localhost:5000", { transports: ["websocket"] });

// -------------------------------------------------------
// How long (ms) a SERVED order stays visible before
// fading out automatically. 2.5 minutes = 150 000 ms.
// -------------------------------------------------------
const SERVED_HIDE_DELAY_MS = 2.5 * 60 * 1000; // 2.5 minutes

// -------------------------------------------------------
// Status config — UPPERCASE keys to match backend values
// -------------------------------------------------------
const STATUS_CONFIG = {
  RECEIVED: {
    label: "Order Received",
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-500",
    Icon: Clock,
    iconColor: "text-amber-500",
    step: 1
  },
  PREPARING: {
    label: "Being Prepared",
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    dot: "bg-blue-500",
    Icon: ChefHat,
    iconColor: "text-blue-500",
    step: 2
  },
  READY: {
    label: "Ready to Serve! 🎉",
    color: "text-green-600",
    bg: "bg-green-50",
    border: "border-green-200",
    dot: "bg-green-500",
    Icon: CheckCircle,
    iconColor: "text-green-500",
    step: 3
  },
  SERVED: {
    label: "Served",
    color: "text-gray-400",
    bg: "bg-gray-50",
    border: "border-gray-200",
    dot: "bg-gray-400",
    Icon: Truck,
    iconColor: "text-gray-400",
    step: 4
  }
};

const DinerOrders = () => {

  const { tableId } = useParams();
  const navigate    = useNavigate();
  const tableName   = sessionStorage.getItem("tableName") || `Table ${tableId}`;

  const [orders, setOrders]           = useState([]);
  const [loading, setLoading]         = useState(true);
  const [refreshing, setRefreshing]   = useState(false);
  const [callingWaiter, setCallingWaiter] = useState(false);
  const [waiterCalled, setWaiterCalled]   = useState(false);

  // -------------------------------------------------------
  // hiddenOrderIds — set of order IDs that have been
  // SERVED long enough and should no longer render.
  // -------------------------------------------------------
  const [hiddenOrderIds, setHiddenOrderIds] = useState(new Set());

  // Map of orderId → setTimeout handle so we can clear
  // timers if the component unmounts or orders refresh.
  const hideTimers = useRef({});

  // -------------------------------------------------------
  // Schedule auto-hide for a single SERVED order.
  // "servedAt" is the timestamp when it became SERVED
  // (either now, or parsed from created_at/updated_at).
  // -------------------------------------------------------
  const scheduleHide = (orderId, servedAt) => {
    // Don't schedule twice for the same order
    if (hideTimers.current[orderId]) return;

    const elapsed  = Date.now() - new Date(servedAt).getTime();
    const remaining = Math.max(0, SERVED_HIDE_DELAY_MS - elapsed);

    hideTimers.current[orderId] = setTimeout(() => {
      setHiddenOrderIds((prev) => new Set([...prev, orderId]));
      delete hideTimers.current[orderId];
    }, remaining);
  };

  // -------------------------------------------------------
  // Clear all pending timers (used on unmount / re-fetch)
  // -------------------------------------------------------
  const clearAllTimers = () => {
    Object.values(hideTimers.current).forEach(clearTimeout);
    hideTimers.current = {};
  };

  // -------------------------------------------------------
  // After orders state changes, schedule hide timers for
  // any orders that are already SERVED.
  // -------------------------------------------------------
  useEffect(() => {
    orders.forEach((order) => {
      const statusKey = (order.status || "").toUpperCase();
      if (statusKey === "SERVED" && !hiddenOrderIds.has(order.id)) {
        // Use updated_at if available, fall back to created_at, fall back to now.
        const servedAt = order.updated_at || order.served_at || order.created_at || new Date();
        scheduleHide(order.id, servedAt);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  // -------------------------------------------------------
  // Fetch orders
  // -------------------------------------------------------
  const fetchOrders = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    try {
      const res  = await axios.get(`/orders/table/${tableId}`);
      const data = res.data;
      const list = Array.isArray(data) ? data : data?.orders || data?.data || [];
      setOrders(list);
    } catch (err) {
      console.error(err);
      setOrders([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // -------------------------------------------------------
  // Socket + polling
  // -------------------------------------------------------
  useEffect(() => {
    fetchOrders();

    socket.emit("join_table", tableId);

    socket.on("order_status_updated", (data) => {
      if (String(data.table_id) !== String(tableId)) return;

      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== data.order_id) return o;
          const updated = { ...o, status: data.status };

          // If the NEW status is SERVED, start the hide timer immediately
          if ((data.status || "").toUpperCase() === "SERVED") {
            scheduleHide(o.id, new Date());
          }

          return updated;
        })
      );
    });

    const interval = setInterval(() => fetchOrders(), 20000);

    return () => {
      clearInterval(interval);
      socket.off("order_status_updated");
      clearAllTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableId]);

  // -------------------------------------------------------
  // Call Waiter — POST /call/direct
  // -------------------------------------------------------
  const callWaiter = async () => {
    setCallingWaiter(true);
    try {
      await axios.post("/call/direct", {
        table_id: tableId,
        reason: "assistance"
      });
      setWaiterCalled(true);
      setTimeout(() => setWaiterCalled(false), 5000);
    } catch (err) {
      console.error(err);
      setWaiterCalled(true);
      setTimeout(() => setWaiterCalled(false), 5000);
    } finally {
      setCallingWaiter(false);
    }
  };

  // -------------------------------------------------------
  // Filter out hidden (served + expired) orders
  // -------------------------------------------------------
  const visibleOrders = orders.filter((o) => !hiddenOrderIds.has(o.id));

  // -------------------------------------------------------
  // Loading
  // -------------------------------------------------------
  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  // -------------------------------------------------------
  // Render
  // -------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#faf8f5] pb-[80px]">

      {/* HEADER */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-gray-200/60 px-4 py-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <p className="text-orange-500 text-[10px] font-bold tracking-widest uppercase">{tableName}</p>
            <h1
              className="text-gray-900 text-xl font-black"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              My Orders
            </h1>
          </div>
          <button
            onClick={() => fetchOrders(true)}
            className={`w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-200 transition ${
              refreshing ? "animate-spin" : ""
            }`}
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      <div className="px-4 pt-5 space-y-4">

        {/* CALL WAITER */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={callWaiter}
          disabled={callingWaiter || waiterCalled}
          className={`w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-sm border transition-all shadow-sm ${
            waiterCalled
              ? "bg-green-50 border-green-200 text-green-600"
              : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
          }`}
        >
          <Bell size={18} className={waiterCalled ? "text-green-500" : "text-red-500"} />
          {waiterCalled
            ? "Waiter is on the way! 🙌"
            : callingWaiter
            ? "Calling..."
            : "Call Waiter"}
        </motion.button>

        {/* EMPTY STATE */}
        {visibleOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-300">
            <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mb-4">
              <ShoppingBag size={36} className="text-gray-300" />
            </div>
            <p className="text-lg font-bold text-gray-400">No orders yet</p>
            <p className="text-sm text-gray-300 mt-1 mb-5">Start by browsing our menu</p>
            <button
              onClick={() => navigate(`/diner/${tableId}/menu`)}
              className="bg-red-500 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-md shadow-red-200"
            >
              Browse Menu →
            </button>
          </div>
        ) : (
          <AnimatePresence>
            {visibleOrders.map((order) => {
              const statusKey = (order.status || "RECEIVED").toUpperCase();
              const cfg = STATUS_CONFIG[statusKey] || STATUS_CONFIG.RECEIVED;

              return (
                <motion.div
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  // Smooth fade-out when the order gets removed from visibleOrders
                  exit={{ opacity: 0, y: -16, scale: 0.97, transition: { duration: 0.5 } }}
                  className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm"
                >
                  {/* ORDER HEADER */}
                  <div className={`${cfg.bg} ${cfg.border} border-b px-5 py-4 flex items-center justify-between`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl ${cfg.bg} border ${cfg.border} flex items-center justify-center`}>
                        <cfg.Icon size={18} className={cfg.iconColor} />
                      </div>
                      <div>
                        <p className="text-gray-400 text-[10px] uppercase tracking-wider font-bold">
                          Order #{order.id}
                        </p>
                        <p className={`font-black text-sm ${cfg.color}`}>{cfg.label}</p>
                      </div>
                    </div>
                    <p className="text-gray-400 text-xs font-medium">
                      {new Date(order.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </p>
                  </div>

                  {/* PROGRESS BAR */}
                  <div className="px-5 pt-4 pb-2">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className="h-1.5 flex-1 rounded-full"
                          style={{
                            backgroundColor: step <= cfg.step
                              ? (
                                  cfg.dot === "bg-amber-500" ? "#f59e0b"
                                  : cfg.dot === "bg-blue-500" ? "#3b82f6"
                                  : cfg.dot === "bg-green-500" ? "#22c55e"
                                  : "#9ca3af"
                                )
                              : "#f3f4f6"
                          }}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between mt-1">
                      {["Received", "Preparing", "Ready", "Served"].map((s, i) => (
                        <p
                          key={i}
                          className={`text-[9px] font-semibold ${
                            i + 1 <= cfg.step ? cfg.color : "text-gray-300"
                          }`}
                        >
                          {s}
                        </p>
                      ))}
                    </div>
                  </div>

                  {/* ORDER ITEMS */}
                  <div className="px-5 py-3 space-y-2 border-t border-gray-100">
                    {(order.items || []).map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <p className="text-gray-600 text-sm">
                          {item.name || item.menu_name}
                          <span className="text-gray-300"> × {item.quantity}</span>
                        </p>
                        <p className="text-gray-600 text-sm font-semibold">
                          ₹{(Number(item.price) * item.quantity).toFixed(0)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* NOTE */}
                  {order.note && (
                    <div className="px-5 pb-3">
                      <p className="text-gray-400 text-xs italic bg-gray-50 rounded-xl px-3 py-2">
                        "{order.note}"
                      </p>
                    </div>
                  )}

                  {/* TOTAL */}
                  <div className="border-t border-gray-100 px-5 py-4 flex items-center justify-between">
                    <p className="text-gray-400 text-sm font-medium">Total Amount</p>
                    <p className="text-red-500 font-black text-lg">
                      ₹{Number(order.total_amount || order.total || 0).toFixed(0)}
                    </p>
                  </div>

                  {/* SERVED COUNTDOWN HINT */}
                  {statusKey === "SERVED" && (
                    <div className="px-5 pb-4">
                      <p className="text-[10px] text-gray-300 text-center italic">
                        This order will disappear shortly ✓
                      </p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}

        {/* ORDER MORE CTA */}
        {visibleOrders.length > 0 && (
          <button
            onClick={() => navigate(`/diner/${tableId}/menu`)}
            className="w-full bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-bold py-4 rounded-2xl transition-colors text-sm shadow-sm flex items-center justify-center gap-2"
          >
            <Plus size={16} className="text-orange-500" />
            Order More Items
          </button>
        )}
      </div>

      {/* BOTTOM TAB BAR */}
      <DinerTabBar />
    </div>
  );
};

export default DinerOrders;