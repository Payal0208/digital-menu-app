// src/components/diner/DinerTabBar.jsx

import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Home, UtensilsCrossed, ClipboardList, Bot } from "lucide-react";
import { motion } from "framer-motion";

const TABS = [
  {
    key: "home",
    label: "Home",
    icon: Home,
    path: (tableId) => `/diner/${tableId}/home`,
  },
  {
    key: "menu",
    label: "Menu",
    icon: UtensilsCrossed,
    path: (tableId) => `/diner/${tableId}/menu`,
  },
  {
    key: "orders",
    label: "Orders",
    icon: ClipboardList,
    path: (tableId) => `/diner/${tableId}/orders`,
  },
  {
    key: "chatbot",
    label: "Chef AI",
    icon: Bot,
    path: (tableId) => `/diner/${tableId}/chatbot`,
  },
];

const DinerTabBar = () => {
  const navigate = useNavigate();
  const { tableId } = useParams();
  const { pathname } = useLocation();

  const activeKey = TABS.find((t) => pathname.includes(`/${t.key}`))?.key || "home";

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      {/* subtle top shadow line */}
      <div className="h-px bg-gray-200/80" />

      <div className="bg-white/95 backdrop-blur-xl px-2 pb-safe">
        <div className="flex items-center justify-around h-[62px]">
          {TABS.map((tab) => {
            const isActive = activeKey === tab.key;
            const Icon = tab.icon;

            return (
              <button
                key={tab.key}
                onClick={() => navigate(tab.path(tableId))}
                className="relative flex flex-col items-center justify-center gap-0.5 flex-1 h-full"
              >
                {/* active pill background */}
                {isActive && (
                  <motion.div
                    layoutId="tab-pill"
                    className="absolute inset-x-2 top-2 bottom-2 rounded-2xl bg-orange-50"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}

                <span className="relative z-10">
                  <Icon
                    size={20}
                    strokeWidth={isActive ? 2.5 : 1.8}
                    className={`transition-colors duration-200 ${
                      isActive ? "text-orange-500" : "text-gray-400"
                    }`}
                  />
                </span>

                <span
                  className={`relative z-10 text-[10px] font-bold tracking-wide transition-colors duration-200 ${
                    isActive ? "text-orange-500" : "text-gray-400"
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DinerTabBar;