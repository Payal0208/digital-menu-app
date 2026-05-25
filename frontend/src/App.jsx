import { Routes, Route, Navigate } from "react-router-dom";

// ============================================
// AUTH PAGES
// ============================================

import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import RoleSelect from "./pages/auth/RoleSelect";

// ============================================
// DINER PAGES
// ============================================

import DinerLanding from "./pages/diner/DinerLanding";
import DinerMenu from "./pages/diner/DinerMenu";
import DinerCart from "./pages/diner/DinerCart";
import DinerOrders from "./pages/diner/DinerOrders";
import DinerSuccess from "./pages/diner/DinerSuccess";
import DinerChatbot from "./pages/diner/DinerChatbot";

// ============================================
// DASHBOARDS
// ============================================

import WaiterDashboard from "./pages/waiter/WaiterDashboard";
import ManagerDashboard from "./pages/manager/ManagerDashboard";
import MasterDashboard from "./pages/master/MasterDashboard";

// ============================================
// PROTECTED ROUTE
// ============================================

import ProtectedRoute from "./components/common/ProtectedRoute";

function App() {

  return (

    <Routes>

      {/* ============================================
          HOME
      ============================================ */}

      <Route
        path="/"
        element={<RoleSelect />}
      />

      {/* ============================================
          AUTH
      ============================================ */}

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/signup"
        element={<Signup />}
      />

      {/* ============================================
          DINER FLOW
      ============================================ */}

      {/* ROOT DINER URL → REDIRECT TO HOME */}
      <Route
        path="/diner/:tableId"
        element={<Navigate to="home" replace />}
      />

      {/* DINER HOME PAGE */}
      <Route
        path="/diner/:tableId/home"
        element={<DinerLanding />}
      />

      {/* DINER MENU PAGE */}
      <Route
        path="/diner/:tableId/menu"
        element={<DinerMenu />}
      />

      {/* DINER CART PAGE */}
      <Route
        path="/diner/:tableId/cart"
        element={<DinerCart />}
      />

      {/* DINER ORDERS PAGE */}
      <Route
        path="/diner/:tableId/orders"
        element={<DinerOrders />}
      />

      {/* DINER SUCCESS PAGE */}
      <Route
        path="/diner/:tableId/success"
        element={<DinerSuccess />}
      />

      {/* DINER CHATBOT PAGE */}
      <Route
        path="/diner/:tableId/chatbot"
        element={<DinerChatbot />}
      />

      {/* ============================================
          MASTER DASHBOARD
      ============================================ */}

      <Route
        path="/master"
        element={
          <ProtectedRoute allowedRoles={[1]}>
            <MasterDashboard />
          </ProtectedRoute>
        }
      />

      {/* ============================================
          MANAGER DASHBOARD
      ============================================ */}

      <Route
        path="/manager"
        element={
          <ProtectedRoute allowedRoles={[1, 2]}>
            <ManagerDashboard />
          </ProtectedRoute>
        }
      />

      {/* ============================================
          WAITER DASHBOARD
      ============================================ */}

      <Route
        path="/waiter"
        element={
          <ProtectedRoute allowedRoles={[3]}>
            <WaiterDashboard />
          </ProtectedRoute>
        }
      />

      {/* ============================================
          FALLBACK
      ============================================ */}

      <Route
        path="*"
        element={<Navigate to="/" />}
      />

    </Routes>

  );

}

export default App;