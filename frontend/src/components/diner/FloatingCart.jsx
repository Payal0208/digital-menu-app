// src/components/diner/FloatingCart.jsx

import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, ChevronRight } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

const FloatingCart = ({ cartItems }) => {

  const navigate = useNavigate();
  const { tableId } = useParams();

  const totalItems = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  const totalPrice = cartItems.reduce((sum, i) => {
    const disc = Number(i.discount_percentage || 0);
    const price = Number(i.price);
    const final = price - (price * disc) / 100;
    return sum + final * i.quantity;
  }, 0);

  return (
    <AnimatePresence>
      {totalItems > 0 && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="fixed bottom-[78px] left-0 right-0 z-50 flex justify-center px-4"
        >
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(`/diner/${tableId}/cart`)}
            className="
              w-full max-w-md relative overflow-hidden rounded-[26px]
              bg-gradient-to-r from-red-500 via-red-500 to-orange-500
              shadow-xl shadow-red-200 px-4 py-3.5
              flex items-center justify-between
            "
          >
            {/* LEFT */}
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
                <ShoppingBag size={20} className="text-white" />
                <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-white text-red-500 text-[9px] font-black flex items-center justify-center shadow-md">
                  {totalItems}
                </div>
              </div>
              <div className="text-left">
                <p className="text-white font-black text-sm leading-none">View Cart</p>
                <p className="text-white/70 text-[11px] mt-0.5">
                  {totalItems} item{totalItems > 1 ? "s" : ""} added
                </p>
              </div>
            </div>

            {/* RIGHT */}
            <div className="flex items-center gap-2">
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-wider text-white/60 font-semibold">Total</p>
                <motion.p
                  key={totalPrice}
                  initial={{ scale: 0.85, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-white text-xl font-black leading-none"
                >
                  ₹{totalPrice.toFixed(0)}
                </motion.p>
              </div>
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                <ChevronRight size={16} className="text-white" />
              </div>
            </div>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FloatingCart;