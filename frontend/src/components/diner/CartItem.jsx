// src/components/diner/CartItem.jsx

import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import QuantityButton from "./QuantityButton";

const CartItem = ({ item, onIncrease, onDecrease, onRemove }) => {
  const disc = Number(item.discount_percentage || 0);
  const price = Number(item.price);
  const finalUnit = price - (price * disc) / 100;
  const lineTotal = finalUnit * item.quantity;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="bg-white border border-gray-200 rounded-2xl p-4 flex gap-4 items-start shadow-sm"
    >
      {/* IMAGE */}
      <img
        src={
          item.image_url
            ? `http://localhost:5000${item.image_url}`
            : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&q=80"
        }
        alt={item.name}
        className="w-16 h-16 rounded-xl object-cover flex-shrink-0 border border-gray-100"
      />

      {/* DETAILS */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3
            className="text-gray-900 font-bold text-sm leading-snug line-clamp-1"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {item.name}
          </h3>
          <button
            onClick={() => onRemove(item.id)}
            className="text-gray-300 hover:text-red-400 transition-colors flex-shrink-0"
          >
            <Trash2 size={15} />
          </button>
        </div>

        <p className="text-red-400 text-xs mt-0.5 mb-3 font-medium">{item.category_name}</p>

        <div className="flex items-center justify-between">
          <QuantityButton
            quantity={item.quantity}
            onIncrease={() => onIncrease(item.id)}
            onDecrease={() => onDecrease(item.id)}
            small
          />
          <div className="text-right">
            <p className="text-gray-900 font-black text-base">₹{lineTotal.toFixed(0)}</p>
            {item.quantity > 1 && (
              <p className="text-gray-300 text-xs">₹{finalUnit.toFixed(0)} each</p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CartItem;