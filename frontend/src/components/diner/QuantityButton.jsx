// src/components/diner/QuantityButton.jsx

import { motion } from "framer-motion";
import { Plus, Minus } from "lucide-react";

const QuantityButton = ({ quantity, onIncrease, onDecrease, small = false }) => {
  const size = small ? "w-7 h-7 text-xs" : "w-9 h-9 text-sm";
  const iconSize = small ? 13 : 16;

  return (
    <div className="flex items-center gap-2">
      <motion.button
        whileTap={{ scale: 0.85 }}
        onClick={onDecrease}
        className={`${size} rounded-full bg-gray-100 hover:bg-red-100 hover:text-red-500 text-gray-600 flex items-center justify-center transition-colors border border-gray-200`}
      >
        <Minus size={iconSize} />
      </motion.button>

      <span className={`text-gray-900 font-bold min-w-[20px] text-center ${small ? "text-sm" : "text-base"}`}>
        {quantity}
      </span>

      <motion.button
        whileTap={{ scale: 0.85 }}
        onClick={onIncrease}
        className={`${size} rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition-colors shadow-sm shadow-red-200`}
      >
        <Plus size={iconSize} />
      </motion.button>
    </div>
  );
};

export default QuantityButton;