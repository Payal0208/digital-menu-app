// src/pages/diner/DinerLanding.jsx

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import {
  UtensilsCrossed,
  ChevronRight,
  ShoppingBag
} from "lucide-react";

import axios from "../../api/axios";

const DinerLanding = () => {

  // ======================================================
  // ROUTER
  // ======================================================

  const { tableId } = useParams();

  const navigate = useNavigate();

  // ======================================================
  // STATES
  // ======================================================

  const [tableInfo, setTableInfo] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(null);

  // ======================================================
  // CHECK CART
  // ======================================================

  const cart =
    JSON.parse(
      sessionStorage.getItem(
        "dinerCart"
      ) || "[]"
    );

  // ======================================================
  // FETCH TABLE
  // ======================================================

  useEffect(() => {

    const fetchTable = async () => {

      try {

        console.log(
          "OPENING TABLE:",
          tableId
        );

        setLoading(true);

        setError(null);

        // ======================================================
        // CLEAR OLD TABLE SESSION
        // ======================================================

        sessionStorage.removeItem(
          "tableId"
        );

        sessionStorage.removeItem(
          "tableNumericId"
        );

        sessionStorage.removeItem(
          "tableName"
        );

        // ======================================================
        // FETCH TABLE
        // ======================================================

        const res =
          await axios.get(
            `/tables/${tableId}`
          );

        console.log(
          "TABLE RESPONSE:",
          res.data
        );

        const table =
          res.data;

        if (
          !table ||
          !table.table_number
        ) {

          throw new Error(
            "Invalid table data received"
          );

        }

        // ======================================================
        // SAVE SESSION
        // ======================================================

        sessionStorage.setItem(
          "tableId",
          tableId
        );

        sessionStorage.setItem(
          "tableNumericId",
          table.id
        );

        sessionStorage.setItem(
          "tableName",
          `Table ${table.table_number}`
        );

        console.log(
          "NEW TABLE SAVED:",
          {
            tableId,
            numeric: table.id,
            table:
              table.table_number
          }
        );

        setTableInfo(table);

      } catch (err) {

        console.error(
          "TABLE FETCH ERROR:",
          err
        );

        setError(
          "Failed to load table"
        );

        setTableInfo(null);

      } finally {

        setLoading(false);

      }

    };

    if (tableId) {

      fetchTable();

    }

  }, [tableId]);

  // ======================================================
  // NAVIGATION
  // ======================================================

  const handleStart = () => {

    navigate(
      `/diner/${tableId}/menu`
    );

  };

  const handleCart = () => {

    navigate(
      `/diner/${tableId}/cart`
    );

  };

  // ======================================================
  // LOADING
  // ======================================================

  if (loading) {

    return (

      <div className="min-h-screen bg-[#fff7f5] flex items-center justify-center">

        <motion.div
          animate={{
            rotate: 360
          }}
          transition={{
            repeat: Infinity,
            duration: 1,
            ease: "linear"
          }}
          className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full"
        />

      </div>

    );

  }

  // ======================================================
  // ERROR
  // ======================================================

  if (error) {

    return (

      <div className="min-h-screen bg-[#fff7f5] flex items-center justify-center px-5">

        <div className="bg-white rounded-[30px] p-8 shadow-xl border border-red-100 w-full max-w-md">

          <h2 className="text-red-500 text-2xl font-black text-center">
            {error}
          </h2>

        </div>

      </div>

    );

  }

  // ======================================================
  // TABLE NOT FOUND
  // ======================================================

  if (!tableInfo) {

    return (

      <div className="min-h-screen bg-[#fff7f5] flex items-center justify-center px-5">

        <div className="bg-white rounded-[30px] p-8 shadow-xl border border-red-100 w-full max-w-md">

          <h2 className="text-gray-800 text-2xl font-black text-center">
            Table not found
          </h2>

        </div>

      </div>

    );

  }

  // ======================================================
  // MAIN UI
  // ======================================================

  return (

    <div className="min-h-screen bg-[#fff7f5] overflow-hidden">

      {/* ======================================================
          PREMIUM HERO SECTION
      ====================================================== */}

      <div className="relative h-screen overflow-hidden">

        {/* ======================================================
            BANNER IMAGE
        ====================================================== */}

        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1600&auto=format&fit=crop"
          alt="restaurant"
          className="w-full h-full object-cover"
        />

        {/* ======================================================
            DARK OVERLAY
        ====================================================== */}

        <div className="absolute inset-0 bg-black/45" />

        {/* ======================================================
            GRADIENT OVERLAY
        ====================================================== */}

        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/30 to-black/75" />

        {/* ======================================================
            TOP CONTENT
        ====================================================== */}

        <div className="absolute inset-0 px-5 py-6 flex flex-col justify-between">

          {/* ======================================================
              TOP BAR
          ====================================================== */}

          <div className="flex items-start justify-between">

            {/* ======================================================
                RESTAURANT LOGO
            ====================================================== */}

            <motion.div
              initial={{
                opacity: 0,
                scale: 0.8
              }}
              animate={{
                opacity: 1,
                scale: 1
              }}
              transition={{
                duration: 0.5
              }}
              className="w-24 h-24 rounded-[32px] bg-white/95 backdrop-blur-xl shadow-2xl flex items-center justify-center border border-white/40"
            >

              <UtensilsCrossed
                size={38}
                className="text-red-500"
              />

            </motion.div>

            {/* ======================================================
                TABLE BADGE
            ====================================================== */}

            <motion.div
              initial={{
                opacity: 0,
                y: -20
              }}
              animate={{
                opacity: 1,
                y: 0
              }}
              transition={{
                duration: 0.5
              }}
              className="bg-white/95 backdrop-blur-xl px-5 py-3 rounded-[24px] shadow-xl border border-white/40"
            >

              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-500">
                Your Table
              </p>

              <p className="text-[28px] leading-none mt-1 font-black text-red-500">
                T{String(tableInfo.table_number).replace(/^T+/i, "")}
              </p>

            </motion.div>

          </div>

          {/* ======================================================
              WELCOME CONTENT
          ====================================================== */}

          <motion.div
            initial={{
              opacity: 0,
              y: 40
            }}
            animate={{
              opacity: 1,
              y: 0
            }}
            transition={{
              duration: 0.7
            }}
            className="pb-10"
          >

            <p className="text-red-300 text-sm font-bold tracking-[0.25em] uppercase mb-4">
              Premium Dining Experience
            </p>

            <h1
              className="text-white text-[54px] leading-[56px] font-black"
              style={{
                fontFamily:
                  "'Playfair Display', Georgia, serif"
              }}
            >
              Welcome
              <br />
              To Dine In
            </h1>

            <p className="text-white/75 text-base leading-relaxed mt-5 max-w-[340px]">
              Experience seamless digital dining with premium dishes,
              elegant ambiance and quick table ordering.
            </p>

            {/* ======================================================
                BUTTONS
            ====================================================== */}

            <div className="space-y-4 mt-10">

              <div className="flex justify-center mt-10">

  <motion.button
    whileTap={{
      scale: 0.97
    }}
    whileHover={{
      scale: 1.02
    }}
    onClick={handleStart}
    className="px-8 py-3 bg-gradient-to-r from-red-500 via-orange-500 to-orange-400 text-white rounded-2xl font-black text-sm shadow-2xl shadow-red-500/30 flex items-center justify-center gap-2"
  >

    Explore Menu

    <ChevronRight size={18} />

  </motion.button>

</div>

              {/* CART BUTTON */}

              {cart.length > 0 && (

                <motion.button
                  whileTap={{
                    scale: 0.97
                  }}
                  onClick={handleCart}
                  className="w-full bg-white/15 backdrop-blur-xl border border-white/20 text-white py-4 rounded-[24px] font-bold text-base shadow-lg flex items-center justify-center gap-3"
                >

                  <ShoppingBag
                    size={20}
                    className="text-red-300"
                  />

                  View Cart

                  <span className="bg-red-500 text-white text-xs px-2.5 py-1 rounded-full font-black">

                    {
                      cart.reduce(
                        (sum, item) =>
                          sum +
                          item.quantity,
                        0
                      )
                    }

                  </span>

                </motion.button>

              )}

            </div>

          </motion.div>

        </div>

      </div>

    </div>

  );

};

export default DinerLanding;