import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from "../../api/axios";
import { motion } from "framer-motion";

const Login = () => {

  // =========================================
  // STATES
  // =========================================

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);

  // =========================================
  // HOOKS
  // =========================================

  const navigate = useNavigate();

  const { login } = useAuth();

  const { state } = useLocation();

  const role = state?.role;

  // =========================================
  // HANDLE INPUT
  // =========================================

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };

  // =========================================
  // LOGIN FUNCTION
  // =========================================

  const handleLogin = async (e) => {

    e.preventDefault();

    setLoading(true);

    try {

      // =========================================
      // API CALL
      // =========================================

      const res = await axios.post(
        "/auth/login",
        form
      );

      console.log("LOGIN RESPONSE:", res.data);

      const token = res.data.token;

      // =========================================
      // SAVE TOKEN
      // =========================================

      localStorage.clear();

      sessionStorage.clear();

      login(token);

      // =========================================
      // DECODE TOKEN
      // =========================================

      const payload = JSON.parse(
        atob(token.split(".")[1])
      );

      console.log("TOKEN PAYLOAD:", payload);

      // =========================================
      // GET ROLE ID
      // =========================================

      const roleId = Number(payload.role_id);

      console.log("ROLE ID:", roleId);

      // =========================================
      // REDIRECT
      // =========================================

      if (roleId === 1) {

        navigate("/master");

      }

      else if (roleId === 2) {

        navigate("/manager");

      }

      else if (roleId === 3) {

        navigate("/waiter");

      }

      else {

        alert("Invalid role");

        navigate("/");

      }

    } catch (err) {

      console.log(err);

      alert(
        err.response?.data?.message ||
        "Login failed ❌"
      );

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="min-h-screen flex bg-gradient-to-br from-red-50 via-white to-orange-50">

      {/* ========================================= */}
      {/* LEFT SIDE */}
      {/* ========================================= */}

      <div className="hidden md:flex w-1/2 relative">

        <img
          src="https://images.unsplash.com/photo-1550547660-d9450f859349"
          alt="food"
          className="w-full h-full object-cover"
        />

        {/* OVERLAY */}

        <div className="absolute inset-0 bg-red-500/30"></div>

        {/* TEXT */}

        <div className="absolute bottom-12 left-10 text-white">

          <h1 className="text-4xl font-bold">
            Welcome Back 🍔
          </h1>

          <p className="text-sm mt-1">
            Manage restaurant operations smoothly
          </p>

        </div>

      </div>

      {/* ========================================= */}
      {/* RIGHT SIDE */}
      {/* ========================================= */}

      <div className="w-full md:w-1/2 flex items-center justify-center">

        <motion.form
          onSubmit={handleLogin}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-[360px] bg-white/80 backdrop-blur-xl p-8 rounded-2xl shadow-xl space-y-5"
        >

          {/* TITLE */}

          <h2 className="text-3xl font-bold text-red-500 text-center">
            Login
          </h2>

          {/* ROLE */}

          {role && (

            <p className="text-center text-gray-500">

              Logging in as{" "}

              <span className="text-red-500 font-semibold">
                {role}
              </span>

            </p>

          )}

          {/* EMAIL */}

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
            className="w-full p-3 rounded-xl border focus:outline-red-400"
            required
          />

          {/* PASSWORD */}

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            className="w-full p-3 rounded-xl border focus:outline-red-400"
            required
          />

          {/* BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-500 text-white py-3 rounded-xl hover:bg-red-600 transition flex justify-center items-center"
          >

            {loading
              ? "Logging in..."
              : "Login"}

          </button>

          {/* SIGNUP */}

          <p className="text-center text-sm">

            Don’t have an account?{" "}

            <span
              onClick={() =>
                navigate("/signup", {
                  state: { role }
                })
              }
              className="text-red-500 font-semibold cursor-pointer"
            >
              Signup
            </span>

          </p>

        </motion.form>

      </div>

    </div>

  );

};

export default Login;