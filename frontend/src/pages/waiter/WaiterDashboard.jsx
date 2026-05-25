// src/pages/waiter/WaiterDashboard.jsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, ShoppingBag, Table, LogOut } from "lucide-react";
import ManageOrders from "../master/ManageOrders";
import ManageCalls from "./ManageCalls";
import ManageTables from "../master/ManageTables";

// ============================================================
// HELPER — decode JWT and return waiter info
// ============================================================

const getWaiterInfo = () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) return { name: "Waiter", email: "", initial: "W" };
    const payload = JSON.parse(atob(token.split(".")[1]));
    const name = payload.name || payload.username || payload.full_name || "Waiter";
    return {
      name,
      email: payload.email || "",
      initial: name.charAt(0).toUpperCase(),
    };
  } catch {
    return { name: "Waiter", email: "", initial: "W" };
  }
};

// ============================================================
// MAIN COMPONENT
// ============================================================

const WaiterDashboard = () => {

  // ============================================
  // STATES
  // ============================================

  const [activeTab, setActiveTab] = useState("orders");

  // ============================================
  // HOOKS
  // ============================================

  const navigate = useNavigate();
  const waiter = getWaiterInfo();

  // ============================================
  // LOGOUT
  // ============================================

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/");
  };

  return (

    <div className="min-h-screen bg-[#fff7f5] flex">

      {/* ===================================== */}
      {/* SIDEBAR                               */}
      {/* ===================================== */}

      <div className="w-[260px] bg-white border-r border-red-100 p-6 flex flex-col justify-between">

        <div>

          {/* PANEL TITLE */}
          <h1 className="text-3xl font-bold text-red-500 mb-6">
            Waiter Panel
          </h1>

          {/* ── WAITER PROFILE CARD ── */}
          <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-2xl px-4 py-3 mb-8">

            {/* Avatar circle with initial */}
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-400 to-orange-400 flex items-center justify-center flex-shrink-0 shadow-sm">
              <span className="text-white font-black text-base">
                {waiter.initial}
              </span>
            </div>

            <div className="min-w-0">

              <p className="text-gray-800 font-bold text-sm truncate">
                {waiter.name}
              </p>

              {waiter.email && (
                <p className="text-gray-400 text-[11px] truncate">
                  {waiter.email}
                </p>
              )}

              <span className="inline-block mt-0.5 text-[10px] bg-red-100 text-red-500 font-bold px-2 py-0.5 rounded-full">
                Waiter
              </span>

            </div>

          </div>

          {/* ── NAV TABS ── */}
          <div className="space-y-4">

            {/* ORDERS */}
            <button
              onClick={() => setActiveTab("orders")}
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl transition ${
                activeTab === "orders"
                  ? "bg-red-500 text-white"
                  : "hover:bg-red-50"
              }`}
            >
              <ShoppingBag size={20} />
              Orders
            </button>

            {/* TABLES */}
            <button
              onClick={() => setActiveTab("tables")}
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl transition ${
                activeTab === "tables"
                  ? "bg-red-500 text-white"
                  : "hover:bg-red-50"
              }`}
            >
              <Table size={20} />
              Tables
            </button>

            {/* CALLS */}
            <button
              onClick={() => setActiveTab("calls")}
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl transition ${
                activeTab === "calls"
                  ? "bg-red-500 text-white"
                  : "hover:bg-red-50"
              }`}
            >
              <Bell size={20} />
              Customer Calls
            </button>

          </div>

        </div>

        {/* ── LOGOUT BUTTON — pinned to bottom ── */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-gray-400 hover:bg-red-50 hover:text-red-500 transition mt-6"
        >
          <LogOut size={20} />
          Logout
        </button>

      </div>

      {/* ===================================== */}
      {/* CONTENT                               */}
      {/* ===================================== */}

      <div className="flex-1 p-8 overflow-y-auto">

        {/* TOP BAR — greeting */}
        <div className="mb-6">
          <h2 className="text-2xl font-black text-gray-800">
            Hey, {waiter.name}! 👋
          </h2>
          <p className="text-gray-400 text-sm mt-0.5">
            Here's what's happening at your tables today.
          </p>
        </div>

        {/* ORDERS */}
        {activeTab === "orders" && <ManageOrders />}

        {/* TABLES */}
        {activeTab === "tables" && <ManageTables />}

        {/* CALLS */}
        {activeTab === "calls" && <ManageCalls />}

      </div>

    </div>

  );

};

export default WaiterDashboard;