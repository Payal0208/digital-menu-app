// src/components/diner/CategoryTabs.jsx

import { useRef } from "react";
import { motion } from "framer-motion";

const CategoryTabs = ({ categories, activeCategory, onSelect }) => {
  const scrollRef = useRef(null);

  return (
    <div
      ref={scrollRef}
      className="flex gap-2 overflow-x-auto px-4 py-1 no-scrollbar"
      style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
    >
      {/* ALL BUTTON */}
      <motion.button
        whileTap={{ scale: 0.94 }}
        onClick={() => onSelect("")}
        className={`
          relative flex-shrink-0 px-4 h-9 rounded-xl text-xs font-bold
          whitespace-nowrap transition-all duration-300 border
          ${
            activeCategory === ""
              ? "bg-gray-900 text-white border-transparent shadow-md"
              : "bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:text-gray-800"
          }
        `}
      >
        All
      </motion.button>

      {/* CATEGORY BUTTONS */}
      {categories.map((cat) => (
        <motion.button
          key={cat.id}
          whileTap={{ scale: 0.94 }}
          onClick={() => onSelect(cat.id)}
          className={`
            relative flex-shrink-0 px-4 h-9 rounded-xl text-xs font-bold
            whitespace-nowrap transition-all duration-300 border overflow-hidden
            ${
              activeCategory == cat.id
                ? "bg-gray-900 text-white border-transparent shadow-md"
                : "bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:text-gray-800"
            }
          `}
        >
          {activeCategory == cat.id && (
            <motion.div
              layoutId="activeCategoryGlow"
              className="absolute inset-0 bg-gray-800"
              transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
            />
          )}
          <span className="relative z-10">{cat.name}</span>
        </motion.button>
      ))}
    </div>
  );
};

export default CategoryTabs;