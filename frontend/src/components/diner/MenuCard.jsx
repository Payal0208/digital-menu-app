// src/components/diner/MenuCard.jsx

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Minus,
  Eye,
  Flame,
  Clock3,
  X,
  Star,
  CheckCircle,
  Zap,
  ShieldAlert,
  ChefHat,
  UtensilsCrossed,
  Leaf,
} from "lucide-react";

const MenuCard = ({ dish, onAdd, onRemove, cartQty }) => {
  const [open, setOpen] = useState(false);

  const image = dish.image_url
    ? `http://localhost:5000${dish.image_url}`
    : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80";

  const discount = Number(dish.discount_percentage || 0);
  const originalPrice = Number(dish.price);
  const finalPrice = originalPrice - (originalPrice * discount) / 100;

  const isAvailable = dish.is_available === 1 || dish.is_available === true;

  const renderSpice = (level) => {
    const n = Number(level);
    if (!n) return <span style={{ color: "#8b6f5e", fontWeight: 700, fontSize: 12 }}>Medium</span>;
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} style={{ opacity: i <= n ? 1 : 0.2, fontSize: 12 }}>
            🌶️
          </span>
        ))}
      </div>
    );
  };

  return (
    <>
      {/* =====================================================
          CARD — fixed aspect ratio, uniform size
      ===================================================== */}
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        whileHover={{ y: -6, boxShadow: "0 20px 60px rgba(180,120,100,0.18)" }}
        transition={{ duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={{
          background: "#fff",
          borderRadius: 20,
          overflow: "hidden",
          border: "1px solid #f2e8e3",
          boxShadow: "0 2px 16px rgba(180,120,100,0.08)",
          display: "flex",
          flexDirection: "column",
          width: "100%",
          cursor: "pointer",
        }}
      >
        {/* IMAGE — fixed 1:1 aspect ratio for uniformity */}
        <div
          style={{
            position: "relative",
            width: "100%",
            paddingTop: "100%", // perfect square
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          <img
            src={image}
            alt={dish.name}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transition: "transform 0.5s ease, filter 0.3s ease",
              filter: !isAvailable ? "grayscale(1) brightness(0.7)" : "none",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.06)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          />

          {/* Soft gradient overlay */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(to bottom, rgba(0,0,0,0) 45%, rgba(0,0,0,0.45) 100%)",
              pointerEvents: "none",
            }}
          />

          {/* VEG / NON-VEG DOT */}
          <div
            style={{
              position: "absolute",
              top: 10,
              left: 10,
              width: 22,
              height: 22,
              borderRadius: 6,
              border: `2px solid ${dish.is_veg == 1 ? "#3daf6f" : "#d94f4f"}`,
              background: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            }}
          >
            <div
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                background: dish.is_veg == 1 ? "#3daf6f" : "#d94f4f",
              }}
            />
          </div>

          {/* DISCOUNT BADGE */}
          {discount > 0 && isAvailable && (
            <div
              style={{
                position: "absolute",
                top: 10,
                right: 10,
                background: "linear-gradient(135deg, #ff6b6b, #ff8e53)",
                color: "#fff",
                fontSize: 10,
                fontWeight: 800,
                padding: "4px 9px",
                borderRadius: 20,
                boxShadow: "0 2px 10px rgba(255,107,107,0.45)",
                letterSpacing: "0.02em",
              }}
            >
              {discount}% OFF
            </div>
          )}

          {/* OUT OF STOCK */}
          {!isAvailable && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  background: "rgba(0,0,0,0.65)",
                  backdropFilter: "blur(4px)",
                  color: "#fff",
                  fontSize: 11,
                  fontWeight: 800,
                  padding: "8px 18px",
                  borderRadius: 30,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                Out of Stock
              </div>
            </div>
          )}

          {/* BADGES ROW — bottom of image */}
          <div
            style={{
              position: "absolute",
              bottom: 10,
              left: 10,
              right: 10,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
            }}
          >
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
              {dish.is_trending == 1 && isAvailable && (
                <div
                  style={{
                    background: "linear-gradient(135deg, #ff8c42, #ff6b35)",
                    color: "#fff",
                    fontSize: 9,
                    fontWeight: 700,
                    padding: "4px 8px",
                    borderRadius: 20,
                    display: "flex",
                    alignItems: "center",
                    gap: 3,
                    boxShadow: "0 2px 8px rgba(255,107,53,0.5)",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                  }}
                >
                  <Flame size={8} /> Trending
                </div>
              )}
              {dish.is_recommended == 1 && isAvailable && (
                <div
                  style={{
                    background: "linear-gradient(135deg, #fbbf24, #f59e0b)",
                    color: "#fff",
                    fontSize: 9,
                    fontWeight: 700,
                    padding: "4px 8px",
                    borderRadius: 20,
                    display: "flex",
                    alignItems: "center",
                    gap: 3,
                    boxShadow: "0 2px 8px rgba(251,191,36,0.5)",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                  }}
                >
                  <Star size={8} fill="#fff" /> Best
                </div>
              )}
            </div>
          </div>
        </div>

        {/* CARD BODY */}
        <div
          style={{
            padding: "14px 14px 12px",
            display: "flex",
            flexDirection: "column",
            gap: 4,
            flex: 1,
          }}
        >
          {/* CATEGORY */}
          <p
            style={{
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#c97d60",
              margin: 0,
              fontFamily: "'Georgia', serif",
            }}
          >
            {dish.category_name}
          </p>

          {/* DISH NAME */}
          <h3
            style={{
              margin: 0,
              fontSize: 14,
              fontWeight: 800,
              color: "#2c1e18",
              lineHeight: 1.3,
              fontFamily: "'Georgia', 'Times New Roman', serif",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {dish.name}
          </h3>

          {/* DESCRIPTION */}
          <p
            style={{
              margin: 0,
              fontSize: 11,
              color: "#b09585",
              lineHeight: 1.5,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {dish.description || "Fresh chef-crafted dish prepared with premium ingredients."}
          </p>

          {/* PREP TIME */}
          {dish.preparation_time && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                color: "#c4a898",
                fontSize: 10,
              }}
            >
              <Clock3 size={10} />
              <span>{dish.preparation_time} min</span>
            </div>
          )}

          {/* SPACER */}
          <div style={{ flex: 1 }} />

          {/* PRICE + CONTROLS */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 8,
              paddingTop: 10,
              borderTop: "1px solid #f5ede8",
            }}
          >
            {/* PRICE */}
            <div>
              <p
                style={{
                  margin: 0,
                  fontSize: 17,
                  fontWeight: 900,
                  color: "#2c1e18",
                  fontFamily: "'Georgia', serif",
                  lineHeight: 1,
                }}
              >
                ₹{finalPrice.toFixed(0)}
              </p>
              {discount > 0 && (
                <p
                  style={{
                    margin: 0,
                    fontSize: 10,
                    color: "#d4bbb0",
                    textDecoration: "line-through",
                    lineHeight: 1.4,
                  }}
                >
                  ₹{originalPrice.toFixed(0)}
                </p>
              )}
            </div>

            {/* CONTROLS */}
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {/* EYE BUTTON */}
              <motion.button
                whileTap={{ scale: 0.88 }}
                onClick={() => setOpen(true)}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  background: "#faf3ef",
                  border: "1px solid #ecddd6",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#c4a898",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <Eye size={14} />
              </motion.button>

              {/* ADD / QTY */}
              {isAvailable ? (
                cartQty > 0 ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      background: "linear-gradient(135deg, #fff1ee, #fff8f5)",
                      border: "1.5px solid #f5cfc4",
                      borderRadius: 12,
                      padding: "4px 8px",
                    }}
                  >
                    <motion.button
                      whileTap={{ scale: 0.82 }}
                      onClick={() => onRemove && onRemove(dish.id)}
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 7,
                        background: "linear-gradient(135deg, #ff6b6b, #ff8e53)",
                        border: "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        cursor: "pointer",
                        flexShrink: 0,
                      }}
                    >
                      <Minus size={11} />
                    </motion.button>
                    <span
                      style={{
                        color: "#d45f40",
                        fontWeight: 900,
                        fontSize: 13,
                        minWidth: 16,
                        textAlign: "center",
                        fontFamily: "'Georgia', serif",
                      }}
                    >
                      {cartQty}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.82 }}
                      onClick={() => onAdd(dish)}
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 7,
                        background: "linear-gradient(135deg, #ff6b6b, #ff8e53)",
                        border: "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        cursor: "pointer",
                        flexShrink: 0,
                      }}
                    >
                      <Plus size={11} />
                    </motion.button>
                  </div>
                ) : (
                  <motion.button
                    whileTap={{ scale: 0.88 }}
                    onClick={() => onAdd(dish)}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 10,
                      background: "linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%)",
                      border: "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      cursor: "pointer",
                      boxShadow: "0 4px 14px rgba(255,107,107,0.4)",
                      flexShrink: 0,
                    }}
                  >
                    <Plus size={15} />
                  </motion.button>
                )
              ) : (
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: "#f5f0ee",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#d4c4bc",
                    cursor: "not-allowed",
                  }}
                >
                  <Plus size={15} />
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* =====================================================
          DETAILS MODAL
      ===================================================== */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 200,
              background: "rgba(44,30,24,0.55)",
              backdropFilter: "blur(6px)",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              padding: 0,
            }}
            onClick={(e) => e.target === e.currentTarget && setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 80 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 80 }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              style={{
                width: "100%",
                maxWidth: 500,
                maxHeight: "92vh",
                overflowY: "auto",
                background: "#fffaf8",
                borderRadius: "32px 32px 0 0",
                border: "1px solid #f0e4de",
                boxShadow: "0 -20px 80px rgba(44,30,24,0.25)",
              }}
            >
              {/* MODAL IMAGE */}
              <div style={{ position: "relative", flexShrink: 0 }}>
                <img
                  src={image}
                  alt={dish.name}
                  style={{
                    width: "100%",
                    height: 240,
                    objectFit: "cover",
                    display: "block",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.55) 100%)",
                  }}
                />

                {/* CLOSE */}
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setOpen(false)}
                  style={{
                    position: "absolute",
                    top: 16,
                    right: 16,
                    width: 38,
                    height: 38,
                    borderRadius: 14,
                    background: "rgba(255,255,255,0.92)",
                    backdropFilter: "blur(8px)",
                    border: "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#4a2e24",
                    cursor: "pointer",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
                  }}
                >
                  <X size={16} />
                </motion.button>

                {/* VEG/NON-VEG */}
                <div
                  style={{
                    position: "absolute",
                    top: 16,
                    left: 16,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 7,
                      border: `2.5px solid ${dish.is_veg == 1 ? "#3daf6f" : "#d94f4f"}`,
                      background: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <div
                      style={{
                        width: 11,
                        height: 11,
                        borderRadius: "50%",
                        background: dish.is_veg == 1 ? "#3daf6f" : "#d94f4f",
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: "4px 10px",
                      borderRadius: 20,
                      background: dish.is_veg == 1 ? "rgba(61,175,111,0.15)" : "rgba(217,79,79,0.15)",
                      color: dish.is_veg == 1 ? "#3daf6f" : "#d94f4f",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    {dish.is_veg == 1 ? "Pure Veg" : "Non-Veg"}
                  </span>
                </div>

                {/* DISCOUNT ON IMAGE */}
                {discount > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      bottom: 16,
                      left: 16,
                      background: "linear-gradient(135deg, #ff6b6b, #ff8e53)",
                      color: "#fff",
                      fontSize: 11,
                      fontWeight: 800,
                      padding: "5px 12px",
                      borderRadius: 20,
                      boxShadow: "0 4px 12px rgba(255,107,107,0.4)",
                    }}
                  >
                    {discount}% OFF — Save ₹{((originalPrice * discount) / 100).toFixed(0)}
                  </div>
                )}

                {/* BADGES */}
                <div
                  style={{
                    position: "absolute",
                    bottom: 16,
                    right: 16,
                    display: "flex",
                    gap: 6,
                  }}
                >
                  {dish.is_trending == 1 && (
                    <div
                      style={{
                        background: "linear-gradient(135deg, #ff8c42, #ff6b35)",
                        color: "#fff",
                        fontSize: 10,
                        fontWeight: 700,
                        padding: "5px 10px",
                        borderRadius: 20,
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <Flame size={10} /> Trending
                    </div>
                  )}
                  {dish.is_recommended == 1 && (
                    <div
                      style={{
                        background: "linear-gradient(135deg, #fbbf24, #f59e0b)",
                        color: "#fff",
                        fontSize: 10,
                        fontWeight: 700,
                        padding: "5px 10px",
                        borderRadius: 20,
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <Star size={10} fill="#fff" /> Recommended
                    </div>
                  )}
                </div>
              </div>

              {/* MODAL BODY */}
              <div style={{ padding: "20px 20px 32px" }}>
                <p
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    color: "#c97d60",
                    margin: "0 0 6px",
                    fontFamily: "'Georgia', serif",
                  }}
                >
                  {dish.category_name}
                </p>
                <h2
                  style={{
                    margin: "0 0 14px",
                    fontSize: 24,
                    fontWeight: 900,
                    color: "#2c1e18",
                    fontFamily: "'Georgia', 'Times New Roman', serif",
                    lineHeight: 1.2,
                  }}
                >
                  {dish.name}
                </h2>

                {dish.description && (
                  <div
                    style={{
                      background: "#faf3ef",
                      borderRadius: 16,
                      padding: "14px 16px",
                      border: "1px solid #f0e4de",
                      marginBottom: 16,
                    }}
                  >
                    <p style={{ margin: 0, color: "#8b6f5e", fontSize: 13, lineHeight: 1.6 }}>
                      {dish.description}
                    </p>
                  </div>
                )}

                {/* INFO GRID */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 10,
                    marginBottom: 16,
                  }}
                >
                  {/* Prep Time */}
                  <div
                    style={{
                      background: "#fff8f0",
                      border: "1px solid #fde8d0",
                      borderRadius: 16,
                      padding: "12px 14px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
                      <Clock3 size={11} color="#e08030" />
                      <p
                        style={{
                          margin: 0,
                          fontSize: 9,
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.12em",
                          color: "#e08030",
                        }}
                      >
                        Prep Time
                      </p>
                    </div>
                    <p style={{ margin: 0, fontWeight: 800, fontSize: 13, color: "#2c1e18" }}>
                      {dish.preparation_time ? `${dish.preparation_time} mins` : "~20 mins"}
                    </p>
                  </div>

                  {/* Spice Level */}
                  <div
                    style={{
                      background: "#fff5f5",
                      border: "1px solid #fdd5d5",
                      borderRadius: 16,
                      padding: "12px 14px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
                      <Flame size={11} color="#e05555" />
                      <p
                        style={{
                          margin: 0,
                          fontSize: 9,
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.12em",
                          color: "#e05555",
                        }}
                      >
                        Spice Level
                      </p>
                    </div>
                    {renderSpice(dish.spice_level)}
                  </div>

                  {/* Portion */}
                  <div
                    style={{
                      background: "#f0f7ff",
                      border: "1px solid #d0e8ff",
                      borderRadius: 16,
                      padding: "12px 14px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
                      <UtensilsCrossed size={11} color="#3b7dd8" />
                      <p
                        style={{
                          margin: 0,
                          fontSize: 9,
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.12em",
                          color: "#3b7dd8",
                        }}
                      >
                        Portion Size
                      </p>
                    </div>
                    <p style={{ margin: 0, fontWeight: 800, fontSize: 13, color: "#2c1e18" }}>
                      {dish.portion_size || "Full Plate"}
                    </p>
                  </div>

                  {/* Taste Profile */}
                  <div
                    style={{
                      background: "#f8f0ff",
                      border: "1px solid #e0d0ff",
                      borderRadius: 16,
                      padding: "12px 14px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
                      <ChefHat size={11} color="#8040c8" />
                      <p
                        style={{
                          margin: 0,
                          fontSize: 9,
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.12em",
                          color: "#8040c8",
                        }}
                      >
                        Taste Profile
                      </p>
                    </div>
                    <p style={{ margin: 0, fontWeight: 800, fontSize: 13, color: "#2c1e18" }}>
                      {dish.taste_profile || "Rich & Savory"}
                    </p>
                  </div>
                </div>

                {/* ALLERGENS */}
                {dish.allergens && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 12,
                      background: "#fffbf0",
                      border: "1.5px solid #f5e0a0",
                      borderRadius: 16,
                      padding: "14px 16px",
                      marginBottom: 16,
                    }}
                  >
                    <ShieldAlert size={16} color="#c09020" style={{ marginTop: 2, flexShrink: 0 }} />
                    <div>
                      <p
                        style={{
                          margin: "0 0 4px",
                          fontSize: 10,
                          fontWeight: 800,
                          textTransform: "uppercase",
                          letterSpacing: "0.12em",
                          color: "#c09020",
                        }}
                      >
                        ⚠️ Allergens
                      </p>
                      <p style={{ margin: 0, color: "#9a7010", fontSize: 13, lineHeight: 1.5 }}>
                        {dish.allergens}
                      </p>
                    </div>
                  </div>
                )}

                {/* NUTRITION */}
                {(dish.calories || dish.protein || dish.carbs || dish.fat) && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                      <Zap size={13} color="#3daf6f" />
                      <p style={{ margin: 0, fontWeight: 800, fontSize: 13, color: "#2c1e18" }}>
                        Nutrition Information
                      </p>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                      {[
                        { label: "Calories", value: dish.calories, unit: "kcal", bg: "#fffbf0", border: "#fde8a0", color: "#b08000" },
                        { label: "Protein", value: dish.protein, unit: "g", bg: "#f0f7ff", border: "#c0dff8", color: "#2060c0" },
                        { label: "Carbs", value: dish.carbs, unit: "g", bg: "#fff8f0", border: "#fdd8b0", color: "#c06000" },
                        { label: "Fat", value: dish.fat, unit: "g", bg: "#fff5f5", border: "#fdc0c0", color: "#c03030" },
                      ]
                        .filter((n) => n.value)
                        .map((n) => (
                          <div
                            key={n.label}
                            style={{
                              background: n.bg,
                              border: `1px solid ${n.border}`,
                              borderRadius: 14,
                              padding: "10px 6px",
                              textAlign: "center",
                            }}
                          >
                            <p style={{ margin: 0, fontWeight: 900, fontSize: 16, color: "#2c1e18", lineHeight: 1 }}>
                              {n.value}
                            </p>
                            <p style={{ margin: "2px 0 0", fontSize: 9, fontWeight: 700, color: n.color }}>
                              {n.unit}
                            </p>
                            <p style={{ margin: "2px 0 0", fontSize: 9, color: "#b09585" }}>
                              {n.label}
                            </p>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* PRICE + ADD */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingTop: 16,
                    borderTop: "1px solid #f0e4de",
                  }}
                >
                  <div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 30,
                        fontWeight: 900,
                        color: "#2c1e18",
                        fontFamily: "'Georgia', serif",
                        lineHeight: 1,
                      }}
                    >
                      ₹{finalPrice.toFixed(0)}
                    </p>
                    {discount > 0 && (
                      <p style={{ margin: 0, fontSize: 13, color: "#d4bbb0", textDecoration: "line-through" }}>
                        ₹{originalPrice.toFixed(0)}
                      </p>
                    )}
                  </div>

                  {isAvailable ? (
                    cartQty > 0 ? (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 14,
                          background: "#fff1ee",
                          border: "1.5px solid #f5cfc4",
                          borderRadius: 18,
                          padding: "10px 16px",
                        }}
                      >
                        <motion.button
                          whileTap={{ scale: 0.85 }}
                          onClick={() => onRemove && onRemove(dish.id)}
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 12,
                            background: "linear-gradient(135deg, #ff6b6b, #ff8e53)",
                            border: "none",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#fff",
                            cursor: "pointer",
                            boxShadow: "0 4px 12px rgba(255,107,107,0.35)",
                          }}
                        >
                          <Minus size={18} />
                        </motion.button>
                        <span
                          style={{
                            color: "#d45f40",
                            fontWeight: 900,
                            fontSize: 20,
                            minWidth: 28,
                            textAlign: "center",
                            fontFamily: "'Georgia', serif",
                          }}
                        >
                          {cartQty}
                        </span>
                        <motion.button
                          whileTap={{ scale: 0.85 }}
                          onClick={() => onAdd(dish)}
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 12,
                            background: "linear-gradient(135deg, #ff6b6b, #ff8e53)",
                            border: "none",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#fff",
                            cursor: "pointer",
                            boxShadow: "0 4px 12px rgba(255,107,107,0.35)",
                          }}
                        >
                          <Plus size={18} />
                        </motion.button>
                      </div>
                    ) : (
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        onClick={() => { onAdd(dish); setOpen(false); }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "0 28px",
                          height: 52,
                          borderRadius: 18,
                          background: "linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%)",
                          border: "none",
                          color: "#fff",
                          fontWeight: 800,
                          fontSize: 14,
                          cursor: "pointer",
                          boxShadow: "0 8px 24px rgba(255,107,107,0.4)",
                          fontFamily: "'Georgia', serif",
                          letterSpacing: "0.02em",
                        }}
                      >
                        <Plus size={18} />
                        Add to Cart
                      </motion.button>
                    )
                  ) : (
                    <div
                      style={{
                        padding: "0 28px",
                        height: 52,
                        borderRadius: 18,
                        background: "#f5efec",
                        color: "#c4b0a8",
                        fontWeight: 800,
                        fontSize: 14,
                        display: "flex",
                        alignItems: "center",
                        cursor: "not-allowed",
                      }}
                    >
                      Out of Stock
                    </div>
                  )}
                </div>

                {/* CART CONFIRMATION */}
                {cartQty > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      marginTop: 12,
                      background: "#f0faf5",
                      border: "1px solid #b8e8ce",
                      borderRadius: 14,
                      padding: "10px 14px",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <CheckCircle size={15} color="#3daf6f" />
                    <p style={{ margin: 0, color: "#3daf6f", fontSize: 13, fontWeight: 700 }}>
                      {cartQty} {cartQty === 1 ? "item" : "items"} in your cart
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default MenuCard;