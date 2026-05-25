import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import {
  ShoppingBag,
  Users,
  UtensilsCrossed,
  IndianRupee,
  TrendingUp,
  Clock3
} from "lucide-react";

import axios from "../../api/axios";

import MasterLayout from "./MasterLayout";

import ManageUsers from "./ManageUsers";
import ManageMenu from "./ManageMenu";
import ManageOrders from "./ManageOrders";
import ManageTables from "./ManageTables";

const MasterDashboard = () => {

  // =====================================================
  // ACTIVE TAB
  // =====================================================

  const [activeTab, setActiveTab] = useState("dashboard");

  // =====================================================
  // STATES
  // =====================================================

  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [menu, setMenu] = useState([]);

  // =====================================================
  // FETCH DATA
  // =====================================================

  useEffect(() => {

    fetchUsers();
    fetchOrders();
    fetchMenu();

  }, []);

  // =====================================================
  // FETCH USERS
  // =====================================================

  const fetchUsers = async () => {

    try {

      const res = await axios.get("/users");

      setUsers(res.data || []);

    } catch (err) {

      console.log(err);

    }
  };

  // =====================================================
  // FETCH ORDERS
  // =====================================================

  const fetchOrders = async () => {

    try {

      const res = await axios.get("/orders");

      setOrders(res.data || []);

    } catch (err) {

      console.log(err);

    }
  };

  // =====================================================
  // FETCH MENU
  // =====================================================

  const fetchMenu = async () => {

    try {

      const res = await axios.get("/menu");

      setMenu(res.data || []);

    } catch (err) {

      console.log(err);

    }
  };

  // =====================================================
  // REVENUE
  // =====================================================

  const revenue = orders.reduce(
    (acc, item) => acc + Number(item.total_amount || 0),
    0
  );

  // =====================================================
  // STATS
  // =====================================================

  const stats = [

    {
      title: "Total Orders",
      value: orders.length,
      icon: <ShoppingBag size={30} />
    },

    {
      title: "Total Users",
      value: users.length,
      icon: <Users size={30} />
    },

    {
      title: "Menu Items",
      value: menu.length,
      icon: <UtensilsCrossed size={30} />
    },

    {
      title: "Revenue",
      value: `₹${revenue}`,
      icon: <IndianRupee size={30} />
    }

  ];

  return (

    <MasterLayout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    >

      {/* ===================================================== */}
      {/* PAGE TITLE */}
      {/* ===================================================== */}

      <div className="flex justify-between items-center mb-10">

        <div>

          <h1 className="text-5xl font-bold text-red-500">
            owner Dashboard
          </h1>

          <p className="text-gray-500 mt-3 text-lg">
            Manage your complete restaurant system
          </p>

        </div>

      </div>

      {/* ===================================================== */}
      {/* DASHBOARD */}
      {/* ===================================================== */}

      {activeTab === "dashboard" && (

        <div className="space-y-8">

          {/* ===================================================== */}
          {/* TOP STATS */}
          {/* ===================================================== */}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

            {stats.map((item, index) => (

              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl p-7 border border-red-100 shadow-sm"
              >

                <div className="flex justify-between items-center">

                  <div>

                    <p className="text-gray-500 text-sm">
                      {item.title}
                    </p>

                    <h2 className="text-4xl font-bold text-red-500 mt-4">
                      {item.value}
                    </h2>

                  </div>

                  <div className="bg-red-100 text-red-500 p-5 rounded-3xl">
                    {item.icon}
                  </div>

                </div>

              </motion.div>

            ))}

          </div>

          {/* ===================================================== */}
          {/* SECOND ROW */}
          {/* ===================================================== */}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* ===================================================== */}
            {/* WELCOME CARD */}
            {/* ===================================================== */}

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-3xl p-8 border border-red-100 shadow-sm"
            >

              <p className="text-gray-500 text-lg">
                Welcome Master 👑
              </p>

              <h2 className="text-5xl font-bold text-red-500 mt-5 leading-tight">
                Restaurant SaaS Panel
              </h2>

              <p className="text-gray-500 mt-6 leading-7 text-lg">
                Manage orders, users, menu items and restaurant
                operations from one powerful admin dashboard.
              </p>

              <div className="mt-8 flex gap-4">

                <button
                  onClick={() => setActiveTab("orders")}
                  className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-2xl transition"
                >
                  View Orders
                </button>

                <button
                  onClick={() => setActiveTab("menu")}
                  className="border border-red-200 hover:bg-red-50 px-6 py-3 rounded-2xl transition"
                >
                  Manage Menu
                </button>

              </div>

            </motion.div>

            {/* ===================================================== */}
            {/* RECENT USERS */}
            {/* ===================================================== */}

            <div className="bg-white rounded-3xl p-7 border border-red-100 shadow-sm">

              <div className="flex justify-between items-center mb-6">

                <h2 className="text-2xl font-bold text-red-500">
                  Recent Users
                </h2>

                <Users size={24} className="text-red-500" />

              </div>

              <div className="space-y-4">

                {users.slice(0, 5).map((user) => (

                  <div
                    key={user.id}
                    className="border border-red-100 rounded-2xl p-4 flex justify-between items-center"
                  >

                    <div>

                      <h3 className="font-bold">
                        {user.name}
                      </h3>

                      <p className="text-sm text-gray-500">
                        {user.email}
                      </p>

                    </div>

                    <div className="bg-red-100 text-red-500 px-3 py-1 rounded-full text-xs font-bold">

                      {
                        Number(user.role_id) === 1
                          ? "MASTER"
                          : Number(user.role_id) === 2
                          ? "MANAGER"
                          : "WAITER"
                      }

                    </div>

                  </div>

                ))}

              </div>

            </div>

            {/* ===================================================== */}
            {/* RECENT ORDERS */}
            {/* ===================================================== */}

            <div className="bg-white rounded-3xl p-7 border border-red-100 shadow-sm">

              <div className="flex justify-between items-center mb-6">

                <h2 className="text-2xl font-bold text-red-500">
                  Recent Orders
                </h2>

                <ShoppingBag size={24} className="text-red-500" />

              </div>

              <div className="space-y-4">

                {orders.slice(0, 5).map((order) => (

                  <div
                    key={order.id}
                    className="border border-red-100 rounded-2xl p-4"
                  >

                    <div className="flex justify-between items-center">

                      <div>

                        <h3 className="font-bold">
                          Table #{order.table_id}
                        </h3>

                        <p className="text-sm text-gray-500">
                          Order #{order.id}
                        </p>

                      </div>

                      <div
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          order.status === "READY"
                            ? "bg-green-100 text-green-600"
                            : order.status === "PREPARING"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-red-100 text-red-500"
                        }`}
                      >
                        {order.status}
                      </div>

                    </div>

                    <h2 className="text-red-500 font-bold text-2xl mt-4">
                      ₹{order.total_amount}
                    </h2>

                  </div>

                ))}

              </div>

            </div>

          </div>

          {/* ===================================================== */}
          {/* QUICK ACTIONS */}
          {/* ===================================================== */}

          <div className="bg-white rounded-3xl p-8 border border-red-100 shadow-sm">

            <div className="flex justify-between items-center mb-8">

              <h2 className="text-3xl font-bold text-red-500">
                Quick Actions
              </h2>

              <TrendingUp size={30} className="text-red-500" />

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

              {/* USERS */}

              <button
                onClick={() => setActiveTab("users")}
                className="bg-red-500 hover:bg-red-600 text-white rounded-3xl p-7 text-left transition"
              >

                <Users size={35} />

                <h2 className="text-2xl font-bold mt-6">
                  Manage Users
                </h2>

                <p className="mt-3 text-red-100">
                  Add and manage restaurant staff
                </p>

              </button>

              {/* MENU */}

              <button
                onClick={() => setActiveTab("menu")}
                className="bg-white border border-red-200 hover:bg-red-50 rounded-3xl p-7 text-left transition"
              >

                <UtensilsCrossed
                  size={35}
                  className="text-red-500"
                />

                <h2 className="text-2xl font-bold mt-6 text-red-500">
                  Manage Menu
                </h2>

                <p className="mt-3 text-gray-500">
                  Add and update dishes
                </p>

              </button>

              {/* ORDERS */}

              <button
                onClick={() => setActiveTab("orders")}
                className="bg-white border border-red-200 hover:bg-red-50 rounded-3xl p-7 text-left transition"
              >

                <ShoppingBag
                  size={35}
                  className="text-red-500"
                />

                <h2 className="text-2xl font-bold mt-6 text-red-500">
                  Manage Orders
                </h2>

                <p className="mt-3 text-gray-500">
                  Track restaurant orders
                </p>

              </button>

              {/* TABLES */}

              <button
                onClick={() => setActiveTab("tables")}
                className="bg-white border border-red-200 hover:bg-red-50 rounded-3xl p-7 text-left transition"
              >

                <Clock3
                  size={35}
                  className="text-red-500"
                />

                <h2 className="text-2xl font-bold mt-6 text-red-500">
                  Manage Tables
                </h2>

                <p className="mt-3 text-gray-500">
                  Control restaurant tables
                </p>

              </button>

            </div>

          </div>

        </div>

      )}

      {/* ===================================================== */}
      {/* USERS */}
      {/* ===================================================== */}

      {activeTab === "users" && (
        <ManageUsers />
      )}

      {/* ===================================================== */}
      {/* MENU */}
      {/* ===================================================== */}

      {activeTab === "menu" && (
        <ManageMenu />
      )}

      {/* ===================================================== */}
      {/* ORDERS */}
      {/* ===================================================== */}

      {activeTab === "orders" && (
        <ManageOrders />
      )}

      {/* ===================================================== */}
      {/* TABLES */}
      {/* ===================================================== */}

      {activeTab === "tables" && (
        <ManageTables />
      )}

    </MasterLayout>
  );
};

export default MasterDashboard;