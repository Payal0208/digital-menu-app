import {
  Navigate,
  useLocation
} from "react-router-dom";

import {
  useAuth
} from "../../context/AuthContext";

const ProtectedRoute = ({
  children,
  allowedRoles
}) => {

  // ======================================================
  // AUTH CONTEXT
  // ======================================================

  const {
    token,
    role,
    loading
  } = useAuth();

  // ======================================================
  // CURRENT LOCATION
  // ======================================================

  const location = useLocation();

  // ======================================================
  // DEBUG LOGS
  // ======================================================

  console.log(
    "PROTECTED ROUTE TOKEN:",
    token
  );

  console.log(
    "PROTECTED ROUTE ROLE:",
    role
  );

  console.log(
    "PROTECTED ROUTE PATH:",
    location.pathname
  );

  // ======================================================
  // WAIT UNTIL AUTH IS RESTORED
  // ======================================================

  if (loading) {

    return (

      <div className="min-h-screen flex items-center justify-center bg-white">

        <div className="flex flex-col items-center gap-4">

          <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />

          <p className="text-gray-500 font-medium">
            Loading Dashboard...
          </p>

        </div>

      </div>

    );

  }

  // ======================================================
  // NO TOKEN
  // ======================================================

  if (!token) {

    console.log(
      "NO TOKEN FOUND - REDIRECTING"
    );

    return (
      <Navigate
        to="/"
        replace
        state={{
          from: location
        }}
      />
    );

  }

  // ======================================================
  // ROLE MISSING
  // ======================================================

  if (
    role === null ||
    role === undefined
  ) {

    console.log(
      "ROLE NOT RESTORED YET"
    );

    return (

      <div className="min-h-screen flex items-center justify-center bg-white">

        <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />

      </div>

    );

  }

  // ======================================================
  // ROLE CHECK
  // ======================================================

  const numericRole =
    Number(role);

  const hasAccess =
    allowedRoles.includes(
      numericRole
    );

  console.log(
    "HAS ACCESS:",
    hasAccess
  );

  if (!hasAccess) {

    console.log(
      "ACCESS DENIED"
    );

    return (
      <Navigate
        to="/"
        replace
      />
    );

  }

  // ======================================================
  // ACCESS GRANTED
  // ======================================================

  console.log(
    "ACCESS GRANTED"
  );

  return children;

};

export default ProtectedRoute;