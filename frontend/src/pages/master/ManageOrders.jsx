// src/pages/master/ManageOrders.jsx
// ✅ FIXED:
//   1. Real-time socket — new orders appear instantly without refresh
//   2. Shows table_number instead of table_id
//   3. Shows order items
//   4. Live status badge updates when status changes

import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import {
  Clock,
  ChefHat,
  CheckCircle,
  Truck,
  ShoppingBag,
  RefreshCw
} from "lucide-react";
import axios from "../../api/axios";

// -------------------------------------------------------
// Single socket instance (module-level so it's shared)
// -------------------------------------------------------
const socket = io("http://localhost:5000", { transports: ["websocket"] });

// -------------------------------------------------------
// Status config — keys match what the backend sends (UPPERCASE)
// -------------------------------------------------------
const STATUS_CONFIG = {
  RECEIVED: {
    label: "Received",
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    Icon: Clock,
  },
  PREPARING: {
    label: "Preparing",
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    Icon: ChefHat,
  },
  READY: {
    label: "Ready",
    color: "text-green-600",
    bg: "bg-green-50",
    border: "border-green-200",
    Icon: CheckCircle,
  },
  SERVED: {
    label: "Served",
    color: "text-gray-400",
    bg: "bg-gray-50",
    border: "border-gray-200",
    Icon: Truck,
  },
};

const STATUSES = ["RECEIVED", "PREPARING", "READY", "SERVED"];

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const audioRef = useRef(null);

  // -------------------------------------------------------
  // Fetch all orders
  // -------------------------------------------------------
  const fetchOrders = async () => {
    try {
      const res = await axios.get("/orders");
      setOrders(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------
  // Socket setup — join waiter room for live updates
  // -------------------------------------------------------
  useEffect(() => {
    fetchOrders();
    socket.emit("join_waiter");

    // ✅ New order from diner → prepend to list
    socket.on("order_received", (data) => {
      // Play sound
      if (audioRef.current) audioRef.current.play().catch(() => {});

      // Refetch so we get the full order with items
      fetchOrders();
    });

    // ✅ Status update from another dashboard session
    socket.on("order_status_updated", (data) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === data.order_id ? { ...o, status: data.status } : o
        )
      );
    });

    return () => {
      socket.off("order_received");
      socket.off("order_status_updated");
    };
  }, []);

  // -------------------------------------------------------
  // Update order status
  // -------------------------------------------------------
  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      await axios.put(`/orders/${id}`, { status });
      // Optimistic update
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status } : o))
      );
    } catch (err) {
      console.error(err);
      alert("Failed to update status. Please try again.");
    } finally {
      setUpdating(null);
    }
  };

  // -------------------------------------------------------
  // Render
  // -------------------------------------------------------
  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-4 border-red-200 border-t-red-500 rounded-full animate-spin" />
      </div>
    );
  }

  const activeOrders = orders.filter((o) => o.status !== "SERVED");
  const servedOrders = orders.filter((o) => o.status === "SERVED");

  return (
    <div>
      {/* Notification sound */}
      <audio ref={audioRef} src="/notification.mp3" preload="auto" />

      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-red-500">Orders Management</h1>
        <div className="flex items-center gap-3">
          <div className="bg-white border border-red-100 rounded-2xl px-5 py-3 shadow-sm text-sm">
            <span className="font-bold text-red-500">{activeOrders.length}</span> active
            &nbsp;/&nbsp;
            <span className="font-bold text-gray-400">{servedOrders.length}</span> served
          </div>
          <button
            onClick={fetchOrders}
            className="w-11 h-11 bg-white border border-red-100 rounded-2xl flex items-center justify-center text-red-400 hover:bg-red-50 transition shadow-sm"
            title="Refresh"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* EMPTY STATE */}
      {orders.length === 0 && (
        <div className="bg-white rounded-3xl border border-red-100 p-16 text-center">
          <ShoppingBag size={56} className="mx-auto text-red-200 mb-4" />
          <h2 className="text-2xl font-bold text-gray-600">No Orders Yet</h2>
          <p className="text-gray-400 mt-2">New orders will appear here in real-time</p>
        </div>
      )}

      {/* ACTIVE ORDERS */}
      {activeOrders.length > 0 && (
        <div className="space-y-5 mb-8">
          {activeOrders.map((order) => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.RECEIVED;
            const Icon = cfg.Icon;
            return (
              <div
                key={order.id}
                className={`bg-white rounded-3xl border ${cfg.border} p-6 shadow-sm`}
              >
                {/* Order header */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    {/* ✅ FIX: show table_number (from JOIN in backend) */}
                    <h2 className="text-2xl font-bold text-gray-800">
                      Table {order.table_number || order.table_id}
                    </h2>
                    <p className="text-gray-400 text-sm mt-0.5">
                      Order #{order.id} &nbsp;·&nbsp;
                      {new Date(order.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>

                  {/* Status badge */}
                  <div className={`flex items-center gap-2 ${cfg.bg} border ${cfg.border} px-4 py-2 rounded-full`}>
                    <Icon size={15} className={cfg.color} />
                    <span className={`text-sm font-bold ${cfg.color}`}>{cfg.label}</span>
                  </div>
                </div>

                {/* Order items */}
                {order.items && order.items.length > 0 && (
                  <div className="bg-gray-50 rounded-2xl p-4 mb-4 space-y-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          {item.name}
                          <span className="text-gray-400"> × {item.quantity}</span>
                        </span>
                        <span className="text-gray-700 font-semibold">
                          ₹{(Number(item.price) * item.quantity).toFixed(0)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Note */}
                {order.note && (
                  <p className="text-gray-400 text-sm italic mb-4">
                    Note: "{order.note}"
                  </p>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between">
                  <p className="text-xl font-black text-red-500">
                    ₹{Number(order.total_amount || 0).toFixed(0)}
                  </p>

                  {/* Status selector */}
                  <div className="flex gap-2">
                    {STATUSES.map((s) => {
                      const sCfg = STATUS_CONFIG[s];
                      const isActive = order.status === s;
                      return (
                        <button
                          key={s}
                          onClick={() => updateStatus(order.id, s)}
                          disabled={updating === order.id || isActive}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition border ${
                            isActive
                              ? `${sCfg.bg} ${sCfg.border} ${sCfg.color}`
                              : "bg-white border-gray-200 text-gray-400 hover:border-red-200 hover:text-red-500"
                          } disabled:cursor-default`}
                        >
                          {updating === order.id && isActive ? (
                            <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin inline-block" />
                          ) : (
                            sCfg.label
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SERVED ORDERS (collapsed) */}
      {servedOrders.length > 0 && (
        <details className="group">
          <summary className="cursor-pointer text-gray-400 font-semibold text-sm mb-3 flex items-center gap-2 select-none">
            <Truck size={15} />
            Served Orders ({servedOrders.length})
          </summary>
          <div className="space-y-3">
            {servedOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-gray-100 px-5 py-4 flex justify-between items-center opacity-60"
              >
                <div>
                  <p className="font-bold text-gray-500">
                    Table {order.table_number || order.table_id}
                  </p>
                  <p className="text-sm text-gray-400">Order #{order.id}</p>
                </div>
                <p className="font-bold text-gray-500">
                  ₹{Number(order.total_amount || 0).toFixed(0)}
                </p>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
};

export default ManageOrders;