// src/pages/waiter/ManageTables.jsx  (also used in manager + owner dashboards)
// Shows all tables with live occupancy and order status.

import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { UtensilsCrossed, Clock, CheckCircle, ChefHat, Users } from "lucide-react";
import axios from "../../api/axios";

const socket = io("http://localhost:5000", { transports: ["websocket"] });

// -------------------------------------------------------
// Status config
// -------------------------------------------------------
const STATUS_CONFIG = {
  RECEIVED:  { label: "Order Received", color: "text-blue-500",  bg: "bg-blue-50",   border: "border-blue-200",  Icon: Clock },
  CONFIRMED: { label: "Confirmed",      color: "text-purple-500",bg: "bg-purple-50", border: "border-purple-200",Icon: CheckCircle },
  PREPARING: { label: "Preparing",      color: "text-amber-500", bg: "bg-amber-50",  border: "border-amber-200", Icon: ChefHat },
  READY:     { label: "Ready to Serve", color: "text-green-500", bg: "bg-green-50",  border: "border-green-200", Icon: CheckCircle },
  SERVED:    { label: "Served",         color: "text-gray-400",  bg: "bg-gray-50",   border: "border-gray-200",  Icon: CheckCircle },
};

const ManageTables = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);

  // ============================================
  // FETCH TABLES + ACTIVE ORDERS
  // ============================================
  const fetchData = async () => {
    try {
      const [tablesRes, ordersRes] = await Promise.all([
        axios.get("/session/tables"),  // ✅ GET /api/session/tables
        axios.get("/orders")           // ✅ GET /api/orders (authenticated)
      ]);

      const allTables = tablesRes.data || [];
      const allOrders = ordersRes.data || [];

      // Attach active (non-SERVED) orders to each table
      const enriched = allTables.map((t) => ({
        ...t,
        activeOrders: allOrders.filter(
          (o) => String(o.table_id) === String(t.id) && o.status !== "SERVED"
        )
      }));

      setTables(enriched);
    } catch (err) {
      console.error("FETCH TABLES ERROR:", err);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // SOCKET SETUP
  // ============================================
  useEffect(() => {
    fetchData();
    socket.emit("join_waiter");

    // New order placed by diner → add to table's active orders
    socket.on("order_received", (data) => {
      setTables((prev) =>
        prev.map((t) => {
          if (String(t.id) !== String(data.table_id)) return t;
          const alreadyExists = t.activeOrders.find((o) => o.id === data.order_id);
          if (alreadyExists) return t;
          return {
            ...t,
            activeOrders: [
              ...t.activeOrders,
              {
                id: data.order_id,
                status: "RECEIVED",
                total_amount: data.total,
                item_count: data.item_count,
                table_id: data.table_id
              }
            ]
          };
        })
      );
    });

    // Order status changed (PREPARING / READY / SERVED)
    socket.on("order_status_updated", (data) => {
      setTables((prev) =>
        prev.map((t) => {
          if (String(t.id) !== String(data.table_id)) return t;
          return {
            ...t,
            activeOrders:
              data.status === "SERVED"
                ? t.activeOrders.filter((o) => o.id !== data.order_id)
                : t.activeOrders.map((o) =>
                    o.id === data.order_id ? { ...o, status: data.status } : o
                  )
          };
        })
      );
    });

    return () => {
      socket.off("order_received");
      socket.off("order_status_updated");
    };
  }, []);

  // ============================================
  // HELPERS
  // ============================================
  const getTopStatus = (activeOrders) => {
    if (activeOrders.length === 0) return null;
    const priority = ["RECEIVED", "CONFIRMED", "PREPARING", "READY", "SERVED"];
    const statuses = activeOrders.map((o) => o.status);
    return priority.find((s) => statuses.includes(s)) || null;
  };

  // ============================================
  // LOADING
  // ============================================
  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-4 border-red-200 border-t-red-500 rounded-full animate-spin" />
      </div>
    );
  }

  // ============================================
  // EMPTY STATE
  // ============================================
  if (tables.length === 0) {
    return (
      <div>
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-red-500">Tables Management</h1>
          <div className="bg-white border border-red-100 rounded-2xl px-5 py-3 shadow-sm flex items-center gap-2">
            <Users size={18} className="text-red-400" />
            <span><b>0</b> occupied / <b>0</b> total</span>
          </div>
        </div>
        <div className="bg-white rounded-3xl border border-red-100 p-10 text-center">
          <UtensilsCrossed size={50} className="mx-auto text-red-200 mb-4" />
          <h2 className="text-xl font-bold text-gray-500">No tables found</h2>
          <p className="text-gray-400 mt-2">Add tables from the admin panel to see them here.</p>
        </div>
      </div>
    );
  }

  // ============================================
  // RENDER
  // ============================================
  return (
    <div>
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-red-500">Tables Management</h1>
        <div className="bg-white border border-red-100 rounded-2xl px-5 py-3 shadow-sm flex items-center gap-2">
          <Users size={18} className="text-red-400" />
          <span>
            <b>{tables.filter((t) => t.activeOrders.length > 0).length}</b> occupied
            {" / "}
            <b>{tables.length}</b> total
          </span>
        </div>
      </div>

      {/* TABLE GRID */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {tables.map((table) => {
          const topStatus = getTopStatus(table.activeOrders);
          const cfg = topStatus ? STATUS_CONFIG[topStatus] : null;
          const Icon = cfg?.Icon;
          const isOccupied = table.activeOrders.length > 0;

          return (
            <div
              key={table.id}
              className={`rounded-3xl border p-6 text-center transition-all ${
                isOccupied
                  ? `${cfg.bg} ${cfg.border} shadow-sm`
                  : "bg-white border-red-100"
              }`}
            >
              {/* Table number */}
              <h2 className={`text-3xl font-bold mb-2 ${isOccupied ? cfg.color : "text-red-400"}`}>
                Table {table.table_number}
              </h2>

              {/* Status badge */}
              {isOccupied && cfg ? (
                <div className="space-y-2">
                  <div className={`flex items-center justify-center gap-1.5 text-sm font-semibold ${cfg.color}`}>
                    <Icon size={15} />
                    {cfg.label}
                  </div>
                  <p className="text-gray-400 text-xs">
                    {table.activeOrders.length} active order{table.activeOrders.length > 1 ? "s" : ""}
                  </p>
                  {/* Per-order status chips */}
                  <div className="space-y-1 mt-2">
                    {table.activeOrders.map((o) => {
                      const oCfg = STATUS_CONFIG[o.status] || STATUS_CONFIG["RECEIVED"];
                      return (
                        <div
                          key={o.id}
                          className={`text-xs px-2 py-1 rounded-lg font-medium ${oCfg.bg} ${oCfg.color}`}
                        >
                          #{o.id} — {oCfg.label}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-1.5 text-sm text-gray-400 mt-1">
                  <UtensilsCrossed size={14} />
                  Available
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ManageTables;