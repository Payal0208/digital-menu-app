import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const roles = [
  {
    name: "Owner",
    color: "from-red-500 to-red-400",
    icon: "https://cdn-icons-png.flaticon.com/512/1995/1995574.png",
    border: "border-red-200"
  },
  {
    name: "Manager",
    color: "from-orange-500 to-orange-400",
    icon: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
    border: "border-orange-200"
  },
  {
    name: "Waiter",
    color: "from-emerald-500 to-green-400",
    icon: "https://cdn-icons-png.flaticon.com/512/3075/3075977.png",
    border: "border-green-200"
  }
];

const RoleSelect = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-red-50 via-white to-orange-50 px-4">

      {/* HEADER */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl md:text-5xl font-extrabold text-red-500">
          Welcome to Digital Menu 🍽️
        </h1>

        <p className="text-gray-500 mt-3 text-sm md:text-base">
          Choose your role to continue
        </p>
      </motion.div>

      {/* CARDS */}
      <div className="grid md:grid-cols-3 gap-8">

        {roles.map((role, index) => (
          <motion.div
            key={role.name}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.15 }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.97 }}
            className={`w-72 bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl border ${role.border} p-6 text-center`}
          >

            {/* ICON */}
            <div className="flex justify-center">
              <img
                src={role.icon}
                className="w-16 h-16 mb-4"
                alt={role.name}
              />
            </div>

            {/* TITLE */}
            <h2
              className={`text-2xl font-bold bg-gradient-to-r ${role.color} bg-clip-text text-transparent`}
            >
              {role.name}
            </h2>

            <p className="text-gray-500 text-sm mt-1">
              Access dashboard as {role.name.toLowerCase()}
            </p>

            {/* BUTTONS */}
            <div className="mt-6 flex flex-col gap-3">

              {/* LOGIN */}
              <button
                onClick={() => navigate("/login", { state: { role: role.name } })}
                className="bg-red-500 text-white py-2 rounded-xl hover:bg-red-600 transition shadow-md"
              >
                Login
              </button>

              {/* SIGNUP */}
              <button
                onClick={() => navigate("/signup", { state: { role: role.name } })}
                className="border border-red-400 text-red-500 py-2 rounded-xl hover:bg-red-50 transition"
              >
                Signup
              </button>

            </div>

          </motion.div>
        ))}

      </div>

      {/* FOOTER TEXT */}
      <p className="mt-12 text-gray-400 text-sm">
        Fast • Smart • Modern Restaurant System
      </p>

    </div>
  );
};

export default RoleSelect;