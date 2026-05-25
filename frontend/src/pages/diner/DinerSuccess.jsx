// src/pages/diner/DinerSuccess.jsx

import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, UtensilsCrossed, Clock, ChevronRight, PartyPopper } from "lucide-react";

const DinerSuccess = () => {
  const { tableId } = useParams();
  const navigate = useNavigate();
  const tableName = sessionStorage.getItem("tableName") || `Table ${tableId}`;

  return (
    <div className="min-h-screen bg-[#faf8f5] flex flex-col items-center justify-center px-6 relative overflow-hidden">

      {/* BG DECORATION */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-red-100 rounded-full -translate-y-1/2 translate-x-1/2 opacity-60 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-orange-100 rounded-full translate-y-1/2 -translate-x-1/2 opacity-60 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: "spring" }}
        className="relative z-10 flex flex-col items-center text-center max-w-sm w-full"
      >
        {/* SUCCESS ICON */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-28 h-28 bg-gradient-to-br from-green-400 to-green-600 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-green-200 mb-6"
        >
          <CheckCircle size={56} className="text-white" strokeWidth={2.5} />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-green-500 text-xs font-bold tracking-[0.3em] uppercase mb-2"
        >
          Order Confirmed!
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-gray-900 text-4xl font-black mb-3"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          It's on its way!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-gray-400 text-sm leading-relaxed mb-8"
        >
          Your order has been sent to the kitchen. Sit back and relax — we'll bring it right to{" "}
          <span className="text-red-500 font-semibold">{tableName}</span>.
        </motion.p>

        {/* STATUS STEPS */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="w-full bg-white border border-gray-200 rounded-3xl p-5 mb-6 shadow-sm"
        >
          {[
            { icon: CheckCircle, label: "Order Received", done: true, color: "bg-green-500" },
            { icon: UtensilsCrossed, label: "Kitchen Preparing", done: false, color: "bg-gray-200" },
            { icon: Clock, label: "Ready to Serve", done: false, color: "bg-gray-200" }
          ].map((step, i) => (
            <div key={i} className={`flex items-center gap-4 ${i < 2 ? "mb-4" : ""}`}>
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${step.color}`}
              >
                <step.icon
                  size={18}
                  className={step.done ? "text-white" : "text-gray-400"}
                />
              </div>
              <p
                className={`text-sm font-semibold flex-1 text-left ${
                  step.done ? "text-gray-800" : "text-gray-300"
                }`}
              >
                {step.label}
              </p>
              {step.done && <CheckCircle size={16} className="text-green-500" />}
            </div>
          ))}
        </motion.div>

        {/* ACTIONS */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.85 }}
          className="flex flex-col gap-3 w-full"
        >
          <button
            onClick={() => navigate(`/diner/${tableId}/orders`)}
            className="w-full bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-colors shadow-lg shadow-red-200"
          >
            Track My Orders
            <ChevronRight size={20} />
          </button>

          <button
            onClick={() => navigate(`/diner/${tableId}/menu`)}
            className="w-full bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 py-4 rounded-2xl font-semibold transition-colors shadow-sm"
          >
            Order More Items
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default DinerSuccess;