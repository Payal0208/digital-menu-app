// src/pages/diner/DinerMenu.jsx

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  UtensilsCrossed,
  Wine,
  ChevronDown,
  Check,
  SlidersHorizontal,
  X,
  Sparkles,
  Leaf,
} from "lucide-react";
import axios from "../../api/axios";
import MenuCard from "../../components/diner/MenuCard";
import FloatingCart from "../../components/diner/FloatingCart";
import DinerTabBar from "../../components/diner/DinerTabBar";

// ============================================================
// CART HELPERS
// ============================================================

const getCart = () => {
  try { return JSON.parse(sessionStorage.getItem("dinerCart") || "[]"); }
  catch { return []; }
};

const saveCart = (cart) => sessionStorage.setItem("dinerCart", JSON.stringify(cart));

const addToCart = (cart, dish) => {
  const idx = cart.findIndex((i) => i.id === dish.id);
  if (idx > -1) {
    const updated = [...cart];
    updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
    return updated;
  }
  return [...cart, { ...dish, quantity: 1 }];
};

const removeFromCart = (cart, id) =>
  cart.map((i) => (i.id === id ? { ...i, quantity: i.quantity - 1 } : i)).filter((i) => i.quantity > 0);

// ============================================================
// FILTER OPTIONS
// ============================================================

const FILTER_OPTIONS = [
  { key: "all",         label: "All",         color: "#8b6f5e" },
  { key: "veg",         label: "Veg",         color: "#3daf6f" },
  { key: "nonveg",      label: "Non-Veg",     color: "#d94f4f" },
  //{ key: "egg",         label: "Egg",         color: "#c4924a" },
  { key: "trending",    label: "Trending",    color: "#e07840" },
  { key: "recommended", label: "Recommended", color: "#8040c8" },
];

// ============================================================
// EXPLICIT CATEGORY LISTS (by name)
// ============================================================

const VEG_CATEGORY_NAMES = [
  'Aerated Beverages','Beverages','Soup','Salads','Veg Appetizers','Dimsum',
  'Bao','Sushi','Pizza','Pasta','Sides','Veg Indian Main Course','Bowls',
  'Rice & Noodles','Indian Rice','Indian Breads','New Mocktail Menu','Mocktail',
  'Desserts','Open Item','Gourmet Ice-cream'
];

const NONVEG_CATEGORY_NAMES = [
  'Soup','Salads','Non-veg Appetizers','Sea Food Appetizers','Dimsum','Bao',
  'Sushi','Pizza','Pasta','Sides','Non-veg Indian Main Course','Bowls',
  'Rice & Noodles','Indian Rice'
];

const EGG_CATEGORY_NAMES = [
  'Non-veg Appetizers','Sides','Rice & Noodles','Indian Rice'
];

// ============================================================
// CATEGORY IMAGES
// ============================================================

const CATEGORY_IMAGES = {
  "Aerated Beverages": "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=200&q=80",
  "Beverages": "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=200&q=80",
  "New Mocktail Menu": "https://images.unsplash.com/photo-1546171753-97d7676e4602?w=200&q=80",
  "Mocktail": "https://images.unsplash.com/photo-1546171753-97d7676e4602?w=200&q=80",
  "mocktail": "https://images.unsplash.com/photo-1546171753-97d7676e4602?w=200&q=80",
  "Soup": "https://images.unsplash.com/photo-1547592180-85f173990554?w=200&q=80",
  "Salads": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200&q=80",
  "Veg Appetizers": "https://images.unsplash.com/photo-1541014741259-de529411b96a?w=200&q=80",
  "Non-veg Appetizers": "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=200&q=80",
  "Sea Food Appetizers": "https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?w=200&q=80",
  "Dimsum": "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=200&q=80",
  "Bao": "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=200&q=80",
  "Sushi": "https://images.unsplash.com/photo-1553621042-f6e147245754?w=200&q=80",
  "Pizza": "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&q=80",
  "Pasta": "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=200&q=80",
  "Sides": "https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=200&q=80",
  "Veg Indian Main Course": "https://images.unsplash.com/photo-1585937421612-70a008356c36?w=200&q=80",
  "Non-veg Indian Main Course": "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=200&q=80",
  "Indian Main Course": "https://images.unsplash.com/photo-1585937421612-70a008356c36?w=200&q=80",
  "Bowls": "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=200&q=80",
  "Rice & Noodles": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=200&q=80",
  "Indian Rice": "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=200&q=80",
  "Indian Breads": "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&q=80",
  "Desserts": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=200&q=80",
  "Gourmet Ice-cream": "https://images.unsplash.com/photo-1576506295286-5cda18df43e7?w=200&q=80",
  "Open Item": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&q=80",
};

const CATEGORY_FALLBACK_IMAGES = {
  "mocktail": "https://images.unsplash.com/photo-1546171753-97d7676e4602?w=200&q=80",
  "mocktails": "https://images.unsplash.com/photo-1546171753-97d7676e4602?w=200&q=80",
  "new mocktail menu": "https://images.unsplash.com/photo-1546171753-97d7676e4602?w=200&q=80",
  "veg indian main course": "https://images.unsplash.com/photo-1585937421612-70a008356c36?w=200&q=80",
  "non-veg indian main course": "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=200&q=80",
  "indian main course": "https://images.unsplash.com/photo-1585937421612-70a008356c36?w=200&q=80",
  "main course": "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=200&q=80",
  "blended scotch": "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=200&q=80",
  "imported scotch": "https://images.unsplash.com/photo-1574096079513-d8259312b785?w=200&q=80",
  "single malt": "https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=200&q=80",
  "scotch": "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=200&q=80",
  "whisky": "https://images.unsplash.com/photo-1605989272080-88c0f0be0a08?w=200&q=80",
  "whiskey": "https://images.unsplash.com/photo-1605989272080-88c0f0be0a08?w=200&q=80",
  "vodka": "https://images.unsplash.com/photo-1546171753-97d7676e4602?w=200&q=80",
  "rum": "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=200&q=80",
  "gin": "https://images.unsplash.com/photo-1614436163996-25cee5f54290?w=200&q=80",
  "breezer": "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=200&q=80",
  "sparkling wines": "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?w=200&q=80",
  "sparkling": "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?w=200&q=80",
  "domestic red": "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=200&q=80",
  "domestic white": "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=200&q=80",
  "imported wines": "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=200&q=80",
  "wine": "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=200&q=80",
  "mild beer": "https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=200&q=80",
  "beer bucket": "https://images.unsplash.com/photo-1571613316887-6f8d5cbf7ef7?w=200&q=80",
  "beer": "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=200&q=80",
  "classic cocktail": "https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=200&q=80",
  "signature cocktail": "https://images.unsplash.com/photo-1543253687-c931c8e01820?w=200&q=80",
  "cocktail": "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=200&q=80",
  "aerated": "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=200&q=80",
  "fresh juices": "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=200&q=80",
  "juice": "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=200&q=80",
  "drink": "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=200&q=80",
  "beverage": "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=200&q=80",
  "bar": "https://images.unsplash.com/photo-1501426026826-31c667bdf23d?w=200&q=80",
  "shots": "https://images.unsplash.com/photo-1567696153798-9111f9cd3d0d?w=200&q=80",
  "liquor": "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=200&q=80",
  "starter": "https://images.unsplash.com/photo-1541014741259-de529411b96a?w=200&q=80",
  "appetizer": "https://images.unsplash.com/photo-1541014741259-de529411b96a?w=200&q=80",
  "south indian": "https://images.unsplash.com/photo-1630409346824-4f0e7b080087?w=200&q=80",
  "punjabi": "https://images.unsplash.com/photo-1585937421612-70a008356c36?w=200&q=80",
  "dessert": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=200&q=80",
  "ice-cream": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=200&q=80",
  "ice cream": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=200&q=80",
  "pizza": "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&q=80",
  "burger": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&q=80",
  "chinese": "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=200&q=80",
  "dimsum": "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=200&q=80",
  "sushi": "https://images.unsplash.com/photo-1553621042-f6e147245754?w=200&q=80",
  "soup": "https://images.unsplash.com/photo-1547592180-85f173990554?w=200&q=80",
  "salad": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200&q=80",
  "pasta": "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=200&q=80",
  "rice": "https://images.unsplash.com/photo-1536304993881-ff86e0c9c14a?w=200&q=80",
  "bread": "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&q=80",
  "noodle": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=200&q=80",
  "biryani": "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=200&q=80",
  "tandoor": "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=200&q=80",
  "seafood": "https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?w=200&q=80",
  "sea food": "https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?w=200&q=80",
  "sandwich": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=200&q=80",
  "wrap": "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=200&q=80",
  "bowl": "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=200&q=80",
  "egg": "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=200&q=80",
  "veg": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200&q=80",
  "non-veg": "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=200&q=80",
  "open item": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&q=80",
};

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&q=80";

const getCategoryImage = (category) => {
  if (!category) return DEFAULT_IMAGE;
  const categoryName = (category.name || "").trim();
  const categoryNameLower = categoryName.toLowerCase();
  const normalizedImages = Object.fromEntries(
    Object.entries(CATEGORY_IMAGES).map(([key, value]) => [key.trim().toLowerCase(), value])
  );
  if (normalizedImages[categoryNameLower]) return normalizedImages[categoryNameLower];
  const sortedKeys = Object.keys(CATEGORY_FALLBACK_IMAGES).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    if (categoryNameLower.includes(key)) return CATEGORY_FALLBACK_IMAGES[key];
  }
  return DEFAULT_IMAGE;
};

// ============================================================
// PASTEL PILL PALETTES
// ============================================================

const PILL_PALETTES = [
  { bg: "#fff0ee", text: "#c4604a", border: "#fdd5cc" },
  { bg: "#eef8f2", text: "#3d8c5c", border: "#b8e8ce" },
  { bg: "#fff8ee", text: "#b87030", border: "#fde0b0" },
  { bg: "#f0eeff", text: "#6040b8", border: "#d8d0f8" },
  { bg: "#eef5ff", text: "#2858b0", border: "#c0d8f8" },
  { bg: "#ffeef5", text: "#a03060", border: "#f8c0d8" },
  { bg: "#eefcfc", text: "#207080", border: "#b0e8e8" },
  { bg: "#f8fce8", text: "#607018", border: "#dce890" },
];

// ============================================================
// COMPONENT: CategoryPillRow
// ============================================================

const CategoryPillRow = ({ categories, activeCategory, onSelect }) => {
  const scrollRef = useRef(null);

  return (
    <div
      ref={scrollRef}
      style={{
        display: "flex",
        gap: 8,
        overflowX: "auto",
        padding: "10px 16px",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
      }}
    >
      {/* ALL */}
      <button
        onClick={() => onSelect("")}
        style={{
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "7px 16px",
          borderRadius: 30,
          fontSize: 12,
          fontWeight: 700,
          cursor: "pointer",
          transition: "all 0.2s ease",
          whiteSpace: "nowrap",
          border: activeCategory === "" ? "1.5px solid #2c1e18" : "1.5px solid #ecddd6",
          background: activeCategory === "" ? "#2c1e18" : "#fff",
          color: activeCategory === "" ? "#fff" : "#8b6f5e",
          fontFamily: "'Georgia', serif",
        }}
      >
        <UtensilsCrossed size={11} />
        All
      </button>

      {categories.map((cat, idx) => {
        const isActive = String(activeCategory) === String(cat.id);
        const palette = PILL_PALETTES[idx % PILL_PALETTES.length];
        return (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            style={{
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: "7px 14px",
              borderRadius: 30,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              transition: "all 0.2s ease",
              whiteSpace: "nowrap",
              border: isActive ? "1.5px solid #2c1e18" : `1.5px solid ${palette.border}`,
              background: isActive ? "#2c1e18" : palette.bg,
              color: isActive ? "#fff" : palette.text,
              fontFamily: "'Georgia', serif",
            }}
          >
            <div
              style={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                overflow: "hidden",
                flexShrink: 0,
                border: `1px solid ${palette.border}`,
              }}
            >
              <img
                src={getCategoryImage(cat)}
                alt={cat.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  const catNameLower = (cat.name || "").trim().toLowerCase();
                  const sortedKeys = Object.keys(CATEGORY_FALLBACK_IMAGES).sort((a, b) => b.length - a.length);
                  let fallback = DEFAULT_IMAGE;
                  for (const key of sortedKeys) {
                    if (catNameLower.includes(key)) { fallback = CATEGORY_FALLBACK_IMAGES[key]; break; }
                  }
                  e.currentTarget.src = fallback;
                }}
              />
            </div>
            {cat.name}
          </button>
        );
      })}
    </div>
  );
};

// ============================================================
// COMPONENT: FilterDropdown
// ============================================================

const FilterDropdown = ({ activeFilter, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const active = FILTER_OPTIONS.find((f) => f.key === activeFilter) || FILTER_OPTIONS[0];

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        onClick={() => setOpen((p) => !p)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          borderRadius: 30,
          padding: "0 14px",
          height: 36,
          fontSize: 12,
          fontWeight: 700,
          cursor: "pointer",
          transition: "all 0.2s ease",
          background: active.key === "all" ? "#fff" : active.color + "18",
          color: active.color,
          border: `1.5px solid ${active.color}40`,
          fontFamily: "'Georgia', serif",
        }}
      >
        <SlidersHorizontal size={12} />
        <span>{active.label}</span>
        <ChevronDown
          size={12}
          style={{
            transition: "transform 0.2s ease",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
          }}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            style={{
              position: "absolute",
              right: 0,
              top: 44,
              background: "#fffaf8",
              borderRadius: 18,
              boxShadow: "0 12px 48px rgba(44,30,24,0.16)",
              zIndex: 100,
              overflow: "hidden",
              minWidth: 175,
              border: "1px solid #f0e4de",
            }}
          >
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                onClick={() => { onChange(opt.key); setOpen(false); }}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 16px",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  background: activeFilter === opt.key ? opt.color + "12" : "transparent",
                  color: opt.color,
                  border: "none",
                  transition: "background 0.15s",
                  fontFamily: "'Georgia', serif",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = opt.color + "10")}
                onMouseLeave={(e) => (e.currentTarget.style.background = activeFilter === opt.key ? opt.color + "12" : "transparent")}
              >
                <span>{opt.label}</span>
                {activeFilter === opt.key && <Check size={13} />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ============================================================
// COMPONENT: HeroBar
// ============================================================

const HeroBar = ({ tableName, activeTab }) => (
  <div
    style={{
      position: "relative",
      overflow: "hidden",
      background: "linear-gradient(135deg, #fff8f5 0%, #fdf0f8 55%, #f5f0ff 100%)",
      borderBottom: "1px solid #f0e4de",
    }}
  >
    {/* decorative blobs */}
    <div
      style={{
        position: "absolute",
        top: 0,
        right: 0,
        width: 140,
        height: 140,
        borderRadius: "50%",
        background: "radial-gradient(circle, #fdb0d8, transparent)",
        opacity: 0.22,
        transform: "translate(35%, -35%)",
        pointerEvents: "none",
      }}
    />
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 40,
        width: 90,
        height: 90,
        borderRadius: "50%",
        background: "radial-gradient(circle, #fdba74, transparent)",
        opacity: 0.18,
        transform: "translateY(40%)",
        pointerEvents: "none",
      }}
    />
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        width: 200,
        height: 200,
        borderRadius: "50%",
        background: "radial-gradient(circle, #c4b5fd, transparent)",
        opacity: 0.1,
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
      }}
    />

    <div
      style={{
        padding: "18px 20px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "relative",
      }}
    >
      <div>
        <p
          style={{
            margin: "0 0 2px",
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: "#c97d60",
            fontFamily: "'Georgia', serif",
          }}
        >
          {tableName}
        </p>
        <h1
          style={{
            margin: 0,
            fontSize: 26,
            fontWeight: 900,
            color: "#2c1e18",
            fontFamily: "'Georgia', 'Times New Roman', serif",
            letterSpacing: "-0.02em",
            lineHeight: 1.15,
          }}
        >
          {activeTab === "bar" ? "The Bar" : "Our Menu"}
        </h1>
        <p
          style={{
            margin: "3px 0 0",
            fontSize: 12,
            color: "#b09585",
            fontFamily: "'Georgia', serif",
            fontStyle: "italic",
          }}
        >
          {activeTab === "bar" ? "Curated drinks & spirits" : "Crafted with love & care"}
        </p>
      </div>

      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 18,
          background: "linear-gradient(135deg, #f9a8d4 0%, #fdba74 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 6px 20px rgba(249,168,212,0.45)",
          flexShrink: 0,
        }}
      >
        {activeTab === "bar"
          ? <Wine size={22} color="#fff" />
          : <UtensilsCrossed size={22} color="#fff" />
        }
      </div>
    </div>
  </div>
);

// ============================================================
// MAIN COMPONENT
// ============================================================

const DinerMenu = () => {
  const { tableId } = useParams();

  const [menu, setMenu] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("dine");
  const [activeCategory, setActiveCategory] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [cart, setCart] = useState(getCart);

  const tableName = sessionStorage.getItem("tableName") || `Table ${tableId}`;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [menuRes, catRes] = await Promise.all([
          axios.get("/menu"),
          axios.get("/categories"),
        ]);
        const menuData = Array.isArray(menuRes.data)
          ? menuRes.data
          : (menuRes.data?.data || menuRes.data?.menu || []);
        const catData = Array.isArray(catRes.data)
          ? catRes.data
          : (catRes.data?.data || []);
        setMenu(menuData);
        setCategories(catData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => { saveCart(cart); }, [cart]);

  const barCategories = useMemo(() => categories.filter((c) => c.category_type === "bar"), [categories]);
  const dineCategories = useMemo(
    () => categories.filter((c) => c.category_type === "dine" && !c.name.startsWith("OLD_")),
    [categories]
  );
  const barCategoryIds = useMemo(() => new Set(barCategories.map((c) => String(c.id))), [barCategories]);

  const dedupeByName = (cats) => {
    const map = new Map();
    for (const cat of cats) {
      if (!map.has(cat.name)) map.set(cat.name, cat);
    }
    return Array.from(map.values());
  };

  const visibleDineCategories = useMemo(() => {
    let filtered;
    if (activeFilter === "veg")    filtered = dineCategories.filter((c) => VEG_CATEGORY_NAMES.includes(c.name));
    else if (activeFilter === "nonveg") filtered = dineCategories.filter((c) => NONVEG_CATEGORY_NAMES.includes(c.name));
    else if (activeFilter === "egg")    filtered = dineCategories.filter((c) => EGG_CATEGORY_NAMES.includes(c.name));
    else filtered = dineCategories;
    return dedupeByName(filtered);
  }, [dineCategories, activeFilter]);

  useEffect(() => {
    if (activeCategory === "") return;
    const isStillVisible =
      activeTab === "bar"
        ? barCategories.some((c) => String(c.id) === String(activeCategory))
        : visibleDineCategories.some((c) => String(c.id) === String(activeCategory));
    if (!isStillVisible) setActiveCategory("");
  }, [visibleDineCategories, activeFilter, activeTab, activeCategory, barCategories]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setActiveCategory("");
    setActiveFilter("all");
    setSearch("");
  };

  const currentCategories = activeTab === "bar" ? barCategories : visibleDineCategories;

  const filtered = useMemo(() => {
    return menu.filter((dish) => {
      const catIsBar = barCategoryIds.has(String(dish.category_id));
      if (activeTab === "bar" && !catIsBar) return false;
      if (activeTab === "dine" && catIsBar) return false;
      if (search && !dish.name?.toLowerCase().includes(search.toLowerCase())) return false;
      if (activeCategory !== "" && String(dish.category_id) !== String(activeCategory)) return false;
      if (activeTab === "dine") {
        if (activeFilter === "veg")         return dish.is_veg == 1 && dish.is_egg != 1;
        if (activeFilter === "nonveg")      return dish.is_veg == 0 && dish.is_egg != 1;
        if (activeFilter === "egg")         return dish.is_egg == 1;
        if (activeFilter === "trending")    return dish.is_trending == 1;
        if (activeFilter === "recommended") return dish.is_recommended == 1;
      }
      return true;
    });
  }, [menu, search, activeTab, activeCategory, activeFilter, barCategoryIds]);

  const handleAdd    = (dish) => setCart((prev) => addToCart(prev, dish));
  const handleRemove = (id)   => setCart((prev) => removeFromCart(prev, id));
  const cartQtyFor   = (id)   => cart.find((i) => i.id === id)?.quantity || 0;

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          background: "linear-gradient(135deg, #fff8f5 0%, #fdf0f8 55%, #f5f0ff 100%)",
        }}
      >
        <div style={{ display: "flex", gap: 7 }}>
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: i === 0 ? "#f9a8d4" : i === 1 ? "#fdba74" : "#c4b5fd",
              }}
              animate={{ y: [0, -12, 0] }}
              transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.16 }}
            />
          ))}
        </div>
        <p
          style={{
            color: "#c4a4a4",
            fontFamily: "'Georgia', serif",
            fontStyle: "italic",
            fontSize: 14,
            margin: 0,
          }}
        >
          Loading the menu…
        </p>
      </div>
    );
  }

  const activeFilterOption = FILTER_OPTIONS.find((f) => f.key === activeFilter);

  return (
    <div style={{ minHeight: "100vh", paddingBottom: 160, background: "#fdfaf8" }}>

      {/* ── STICKY HEADER ── */}
      <div style={{ position: "sticky", top: 0, zIndex: 50, background: "#fdfaf8" }}>
        {/* Hero */}
        <HeroBar tableName={tableName} activeTab={activeTab} />

        {/* Search + Tabs + Filter row */}
        <div
          style={{
            padding: "10px 16px 10px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            borderBottom: "1px solid #f0e4de",
            background: "#fdfaf8",
          }}
        >
          {/* Search */}
          <div style={{ position: "relative", flex: 1 }}>
            <Search
              size={14}
              style={{
                position: "absolute",
                left: 13,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#c4a898",
              }}
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={activeTab === "bar" ? "Search drinks…" : "Search dishes…"}
              style={{
                width: "100%",
                height: 38,
                borderRadius: 30,
                paddingLeft: 36,
                paddingRight: search ? 34 : 16,
                fontSize: 13,
                outline: "none",
                background: "#fff",
                border: "1.5px solid #f0e0da",
                color: "#3d2b2b",
                fontFamily: "'Georgia', serif",
                boxSizing: "border-box",
                transition: "border-color 0.2s ease",
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "#e0b0a0")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "#f0e0da")}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "#c4a898",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Tab toggle */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: 30,
              padding: 3,
              gap: 2,
              background: "#f5eae5",
              border: "1.5px solid #ead8d0",
              flexShrink: 0,
            }}
          >
            <button
              onClick={() => handleTabChange("bar")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "0 12px",
                height: 28,
                borderRadius: 24,
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
                border: "none",
                transition: "all 0.2s ease",
                background: activeTab === "bar" ? "#2c1e18" : "transparent",
                color: activeTab === "bar" ? "#fff" : "#9b7b6e",
                fontFamily: "'Georgia', serif",
              }}
            >
              <Wine size={11} /> Bar
            </button>
            <button
              onClick={() => handleTabChange("dine")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "0 12px",
                height: 28,
                borderRadius: 24,
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
                border: "none",
                transition: "all 0.2s ease",
                background: activeTab === "dine" ? "#2c1e18" : "transparent",
                color: activeTab === "dine" ? "#fff" : "#9b7b6e",
                fontFamily: "'Georgia', serif",
              }}
            >
              <UtensilsCrossed size={11} /> Dine-in
            </button>
          </div>

          {/* Filter (dine only) */}
          {activeTab === "dine" && (
            <FilterDropdown activeFilter={activeFilter} onChange={setActiveFilter} />
          )}
        </div>

        {/* Category pill row */}
        <div style={{ borderBottom: "1px solid #f0e4de", background: "#fdfaf8" }}>
          <CategoryPillRow
            categories={currentCategories}
            activeCategory={activeCategory}
            onSelect={setActiveCategory}
          />
        </div>
      </div>

      {/* ── ACTIVE FILTER BADGE ── */}
      {activeTab === "dine" && activeFilter !== "all" && (
        <div
          style={{
            padding: "10px 16px 4px",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              fontSize: 12,
              fontWeight: 700,
              padding: "5px 12px",
              borderRadius: 20,
              color: activeFilterOption?.color,
              background: activeFilterOption?.color + "14",
              border: `1.5px solid ${activeFilterOption?.color}30`,
              fontFamily: "'Georgia', serif",
            }}
          >
            <Sparkles size={10} />
            {activeFilterOption?.label}
            <button
              onClick={() => setActiveFilter("all")}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "inherit",
                opacity: 0.6,
                display: "flex",
                alignItems: "center",
                marginLeft: 2,
              }}
            >
              <X size={10} />
            </button>
          </div>
          <p style={{ margin: 0, fontSize: 11, color: "#c4a4a4", fontFamily: "'Georgia', serif" }}>
            {filtered.length} item{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>
      )}

      {/* ── RESULT COUNT ── */}
      {(activeTab === "bar" || activeFilter === "all") && filtered.length > 0 && (
        <div
          style={{
            padding: "14px 18px 6px",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 11,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              color: "#c4a4a4",
              fontFamily: "'Georgia', serif",
              whiteSpace: "nowrap",
            }}
          >
            {filtered.length} {activeTab === "bar" ? "drinks" : "dishes"}
          </p>
          <div style={{ flex: 1, height: 1, background: "#f0e4de" }} />
        </div>
      )}

      {/* ── 4-COLUMN GRID ── */}
      <div style={{ padding: "10px 16px 16px" }}>
        {filtered.length === 0 ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 80,
              paddingBottom: 80,
            }}
          >
            <div
              style={{
                width: 80,
                height: 80,
                borderRadius: 28,
                background: "linear-gradient(135deg, #fce8f3, #fff5f0)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              {activeTab === "bar"
                ? <Wine size={34} color="#f9c8de" />
                : <UtensilsCrossed size={34} color="#f9c8de" />
              }
            </div>
            <p
              style={{
                margin: "0 0 6px",
                fontSize: 16,
                fontWeight: 700,
                color: "#c4a4a4",
                fontFamily: "'Georgia', serif",
                fontStyle: "italic",
              }}
            >
              {activeTab === "bar" ? "No drinks found" : "No dishes found"}
            </p>
            <p style={{ margin: 0, fontSize: 12, color: "#d8c4c0" }}>
              Try a different filter or category
            </p>
          </div>
        ) : (
          /* ── 4-column grid — uniform card sizes ── */
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 14,
            }}
          >
            <AnimatePresence>
              {filtered.map((dish, i) => (
                <motion.div
                  key={dish.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.28, delay: i < 8 ? i * 0.04 : 0 }}
                >
                  <MenuCard
                    dish={dish}
                    onAdd={handleAdd}
                    onRemove={handleRemove}
                    cartQty={cartQtyFor(dish.id)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <FloatingCart cartItems={cart} />
      <DinerTabBar />
    </div>
  );
};

export default DinerMenu;