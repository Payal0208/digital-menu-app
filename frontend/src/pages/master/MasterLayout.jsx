import {
  LayoutDashboard,
  Users,
  UtensilsCrossed,
  ShoppingBag,
  Table,
  LogOut
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const MasterLayout = ({ activeTab, setActiveTab, children }) => {

  const { logout } = useAuth();

  const handleLogout = () => {

    logout();

    window.location.href = "/";

  };

  return (
    <div className="min-h-screen flex bg-[#fff7f7]">

      {/* SIDEBAR */}
      <div className="w-[270px] bg-white border-r border-red-100 p-6 flex flex-col justify-between">

        <div>

          <h1 className="text-3xl font-bold text-red-500 mb-10">
            Master Panel 👑
          </h1>

          <div className="space-y-3">

            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl transition ${
                activeTab === "dashboard"
                  ? "bg-red-500 text-white"
                  : "hover:bg-red-50 text-gray-700"
              }`}
            >
              <LayoutDashboard size={20} />
              Dashboard
            </button>

            <button
              onClick={() => setActiveTab("users")}
              className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl transition ${
                activeTab === "users"
                  ? "bg-red-500 text-white"
                  : "hover:bg-red-50 text-gray-700"
              }`}
            >
              <Users size={20} />
              Users
            </button>

            <button
              onClick={() => setActiveTab("menu")}
              className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl transition ${
                activeTab === "menu"
                  ? "bg-red-500 text-white"
                  : "hover:bg-red-50 text-gray-700"
              }`}
            >
              <UtensilsCrossed size={20} />
              Menu
            </button>

            <button
              onClick={() => setActiveTab("orders")}
              className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl transition ${
                activeTab === "orders"
                  ? "bg-red-500 text-white"
                  : "hover:bg-red-50 text-gray-700"
              }`}
            >
              <ShoppingBag size={20} />
              Orders
            </button>

            <button
              onClick={() => setActiveTab("tables")}
              className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl transition ${
                activeTab === "tables"
                  ? "bg-red-500 text-white"
                  : "hover:bg-red-50 text-gray-700"
              }`}
            >
              <Table size={20} />
              Tables
            </button>

          </div>

        </div>

        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white py-4 rounded-2xl flex items-center justify-center gap-2 transition"
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>

      {/* CONTENT */}
      <div className="flex-1 p-8 overflow-y-auto">
        {children}
      </div>

    </div>
  );
};

export default MasterLayout;