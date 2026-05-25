import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "../../api/axios";
import { motion } from "framer-motion";

const Signup = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { state } = useLocation();

  const role = state?.role;

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post("/auth/signup", form);

      alert("Signup successful 🎉");

      navigate("/login", { state: { role } });

    } catch (err) {
      alert("Signup failed ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-red-50 via-white to-orange-50">

      {/* LEFT IMAGE */}
      <div className="hidden md:flex w-1/2 relative">
        <img
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836"
          className="w-full h-full object-cover"
          alt="food"
        />

        {/* overlay */}
        <div className="absolute inset-0 bg-red-500/20"></div>

        <div className="absolute bottom-10 left-10 text-white">
          <h2 className="text-3xl font-bold">Join the Kitchen 🍽️</h2>
          <p className="text-sm">Manage orders like a pro</p>
        </div>
      </div>

      {/* RIGHT FORM */}
      <div className="w-full md:w-1/2 flex items-center justify-center px-4">

        <motion.form
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-[360px] bg-white/80 backdrop-blur-xl p-8 rounded-2xl shadow-xl space-y-5"
        >

          {/* TITLE */}
          <h2 className="text-3xl font-bold text-red-500 text-center">
            Signup
          </h2>

          {/* ROLE INFO */}
          {role && (
            <p className="text-center text-gray-500">
              Creating account as{" "}
              <span className="text-red-500 font-semibold">
                {role}
              </span>
            </p>
          )}

          {/* NAME */}
          <input
            name="name"
            placeholder="Full Name"
            onChange={handleChange}
            className="w-full p-3 rounded-xl border focus:outline-red-400"
          />

          {/* EMAIL */}
          <input
            name="email"
            placeholder="Email Address"
            onChange={handleChange}
            className="w-full p-3 rounded-xl border focus:outline-red-400"
          />

          {/* PASSWORD */}
          <input
            name="password"
            type="password"
            placeholder="Password"
            onChange={handleChange}
            className="w-full p-3 rounded-xl border focus:outline-red-400"
          />

          {/* BUTTON */}
          <button
            onClick={handleSignup}
            disabled={loading}
            className="w-full bg-red-500 text-white py-3 rounded-xl hover:bg-red-600 transition flex items-center justify-center"
          >
            {loading ? "Creating account..." : "Signup"}
          </button>

          {/* LOGIN LINK */}
          <p className="text-center text-sm">
            Already have an account?{" "}
            <span
              onClick={() => navigate("/login", { state: { role } })}
              className="text-red-500 font-semibold cursor-pointer"
            >
              Login
            </span>
          </p>

        </motion.form>
      </div>
    </div>
  );
};

export default Signup;