import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingBag,
  BadgePercent,
  Package,
  Table,
  LogOut,
  Users,
  IndianRupee
} from "lucide-react";

import axios from "../../api/axios";

import ManageMenu from "../master/ManageMenu";
import ManageOrders from "../master/ManageOrders";
import ManageTables from "../master/ManageTables";

import Discount from "./Discount";
import ManageStock from "./ManageStock";

import { useAuth } from "../../context/AuthContext";

const ManagerDashboard = () => {

  // ============================================
  // STATES
  // ============================================

  const [activeTab, setActiveTab] =
    useState("dashboard");

  const [stats, setStats] = useState({
    totalOrders: 0,
    revenue: 0,
    totalMenu: 0,
    totalUsers: 0
  });

  const { logout } = useAuth();

  // ============================================
  // FETCH DASHBOARD DATA
  // ============================================

  const fetchDashboardData = async () => {

    try {

      // ============================
      // FETCH ORDERS
      // ============================

      const orderRes =
        await axios.get("/orders");

      const orders =
        orderRes.data || [];

      // ============================
      // FETCH MENU
      // ============================

      const menuRes =
        await axios.get("/menu");

      const menu =
        menuRes.data || [];

      // ============================
      // FETCH USERS
      // ============================

      const userRes =
        await axios.get("/users");

      const users =
        userRes.data || [];

      // ============================
      // TOTAL REVENUE
      // ============================

      let totalRevenue = 0;

      orders.forEach((order) => {

        totalRevenue +=
          Number(order.total_amount || 0);

      });

      // ============================
      // SET STATS
      // ============================

      setStats({
        totalOrders: orders.length,
        revenue: totalRevenue,
        totalMenu: menu.length,
        totalUsers: users.length
      });

    } catch (err) {

      console.log(err);

    }

  };

  // ============================================
  // LOAD DATA
  // ============================================

  useEffect(() => {

    fetchDashboardData();

  }, []);

  // ============================================
  // LOGOUT
  // ============================================

  const handleLogout = () => {

    logout();

    window.location.href = "/";

  };

  // ============================================
  // DASHBOARD HOME
  // ============================================

  const DashboardHome = () => (

    <div>

      {/* TITLE */}

      <div className="mb-8">

        <h1 className="text-4xl font-bold text-red-500">
          Manager Dashboard
        </h1>

        <p className="text-gray-500 mt-2">
          Restaurant analytics & management
        </p>

      </div>

      {/* STATS */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

        {/* TOTAL ORDERS */}

        <div className="bg-white p-7 rounded-3xl border border-red-100 shadow-sm">

          <div className="flex justify-between items-center">

            <div>

              <h2 className="text-gray-500 text-sm">
                Total Orders
              </h2>

              <h1 className="text-4xl font-bold mt-3 text-red-500">
                {stats.totalOrders}
              </h1>

            </div>

            <div className="bg-red-100 p-4 rounded-2xl">

              <ShoppingBag
                size={28}
                className="text-red-500"
              />

            </div>

          </div>

        </div>

        {/* REVENUE */}

        <div className="bg-white p-7 rounded-3xl border border-red-100 shadow-sm">

          <div className="flex justify-between items-center">

            <div>

              <h2 className="text-gray-500 text-sm">
                Revenue
              </h2>

              <h1 className="text-4xl font-bold mt-3 text-green-500">
                ₹{stats.revenue}
              </h1>

            </div>

            <div className="bg-green-100 p-4 rounded-2xl">

              <IndianRupee
                size={28}
                className="text-green-500"
              />

            </div>

          </div>

        </div>

        {/* MENU ITEMS */}

        <div className="bg-white p-7 rounded-3xl border border-red-100 shadow-sm">

          <div className="flex justify-between items-center">

            <div>

              <h2 className="text-gray-500 text-sm">
                Menu Items
              </h2>

              <h1 className="text-4xl font-bold mt-3 text-orange-500">
                {stats.totalMenu}
              </h1>

            </div>

            <div className="bg-orange-100 p-4 rounded-2xl">

              <UtensilsCrossed
                size={28}
                className="text-orange-500"
              />

            </div>

          </div>

        </div>

        {/* USERS */}

        <div className="bg-white p-7 rounded-3xl border border-red-100 shadow-sm">

          <div className="flex justify-between items-center">

            <div>

              <h2 className="text-gray-500 text-sm">
                Staff Members
              </h2>

              <h1 className="text-4xl font-bold mt-3 text-blue-500">
                {stats.totalUsers}
              </h1>

            </div>

            <div className="bg-blue-100 p-4 rounded-2xl">

              <Users
                size={28}
                className="text-blue-500"
              />

            </div>

          </div>

        </div>

      </div>

    </div>

  );

  return (

    <div className="flex min-h-screen bg-[#fff7f5]">

      {/* ============================================ */}
      {/* SIDEBAR */}
      {/* ============================================ */}

      <div className="w-[280px] bg-white border-r border-red-100 p-6 flex flex-col justify-between">

        <div>

          <h1 className="text-3xl font-bold text-red-500 mb-10">
            Manager Panel
          </h1>

          <div className="space-y-3">

            {/* DASHBOARD */}

            <button
              onClick={() =>
                setActiveTab("dashboard")
              }
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl transition ${
                activeTab === "dashboard"
                  ? "bg-red-500 text-white"
                  : "hover:bg-red-50"
              }`}
            >

              <LayoutDashboard size={20} />

              Dashboard

            </button>

            {/* ORDERS */}

            <button
              onClick={() =>
                setActiveTab("orders")
              }
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl transition ${
                activeTab === "orders"
                  ? "bg-red-500 text-white"
                  : "hover:bg-red-50"
              }`}
            >

              <ShoppingBag size={20} />

              Manage Orders

            </button>

            {/* MENU */}

            <button
              onClick={() =>
                setActiveTab("menu")
              }
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl transition ${
                activeTab === "menu"
                  ? "bg-red-500 text-white"
                  : "hover:bg-red-50"
              }`}
            >

              <UtensilsCrossed size={20} />

              Manage Menu

            </button>

            {/* TABLES */}

            <button
              onClick={() =>
                setActiveTab("tables")
              }
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl transition ${
                activeTab === "tables"
                  ? "bg-red-500 text-white"
                  : "hover:bg-red-50"
              }`}
            >

              <Table size={20} />

              Manage Tables

            </button>

            {/* DISCOUNT */}

            <button
              onClick={() =>
                setActiveTab("discount")
              }
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl transition ${
                activeTab === "discount"
                  ? "bg-red-500 text-white"
                  : "hover:bg-red-50"
              }`}
            >

              <BadgePercent size={20} />

              Discounts

            </button>

            {/* STOCK */}

            <button
              onClick={() =>
                setActiveTab("stock")
              }
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl transition ${
                activeTab === "stock"
                  ? "bg-red-500 text-white"
                  : "hover:bg-red-50"
              }`}
            >

              <Package size={20} />

              Manage Stock

            </button>

          </div>

        </div>

        {/* LOGOUT */}

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-red-50 hover:bg-red-100 text-red-500"
        >

          <LogOut size={20} />

          Logout

        </button>

      </div>

      {/* ============================================ */}
      {/* CONTENT */}
      {/* ============================================ */}

      <div className="flex-1 p-8 overflow-y-auto">

        {activeTab === "dashboard" &&
          <DashboardHome />
        }

        {activeTab === "orders" &&
          <ManageOrders />
        }

        {activeTab === "menu" &&
          <ManageMenu />
        }

        {activeTab === "tables" &&
          <ManageTables />
        }

        {activeTab === "discount" &&
          <Discount />
        }

        {activeTab === "stock" &&
          <ManageStock />
        }

      </div>

    </div>

  );

};

export default ManagerDashboard;