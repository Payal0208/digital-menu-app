// src/pages/waiter/ManageCalls.jsx

import { useEffect, useState, useRef } from "react";
import { Bell, PhoneCall, CheckCircle } from "lucide-react";
import { io } from "socket.io-client";
import axios from "../../api/axios";

const socket = io("http://localhost:5000", { transports: ["websocket"] });

const ManageCalls = () => {
  const [calls, setCalls] = useState([]);
  const [acknowledging, setAcknowledging] = useState(null);
  const audioRef = useRef(null);

  // ============================================
  // FETCH EXISTING PENDING CALLS ON MOUNT
  // ============================================
  const fetchCalls = async () => {
    try {
      const res = await axios.get("/waiter/calls");
      setCalls(res.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  // ============================================
  // SOCKET SETUP
  // ============================================
  useEffect(() => {
    fetchCalls();
    socket.emit("join_waiter");

    socket.on("table_call", (data) => {
      setCalls((prev) => {
        if (prev.find((c) => c.call_id === data.call_id)) return prev;
        return [data, ...prev];
      });
      if (audioRef.current) {
        audioRef.current.play().catch(() => {});
      }
    });

    socket.on("call_acknowledged", (data) => {
      setCalls((prev) => prev.filter((c) => c.call_id !== data.call_id));
    });

    return () => {
      socket.off("table_call");
      socket.off("call_acknowledged");
    };
  }, []);

  // ============================================
  // ACKNOWLEDGE CALL
  // ============================================
  const acknowledgeCall = async (call_id) => {
    setAcknowledging(call_id);
    try {
      await axios.put(`/waiter/calls/${call_id}`);
      setCalls((prev) => prev.filter((c) => c.call_id !== call_id));
    } catch (err) {
      console.log(err);
    } finally {
      setAcknowledging(null);
    }
  };

  // ============================================
  // RENDER
  // ============================================
  return (
    <div>
      <audio ref={audioRef} src="/notification.mp3" preload="auto" />

      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-red-500">Customer Calls</h1>
        <div className="bg-white border border-red-100 rounded-2xl px-5 py-3 shadow-sm flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${calls.length > 0 ? "bg-red-500 animate-pulse" : "bg-gray-300"}`} />
          Active Calls: <b>{calls.length}</b>
        </div>
      </div>

      {/* CALL LIST */}
      <div className="space-y-5">
        {calls.length === 0 && (
          <div className="bg-white rounded-3xl border border-red-100 p-10 text-center">
            <Bell size={60} className="mx-auto text-red-300" />
            <h2 className="text-2xl font-bold mt-5 text-gray-700">No Active Calls</h2>
            <p className="text-gray-500 mt-2">Customer calls will appear here in real-time</p>
          </div>
        )}

        {calls.map((call) => (
          <div
            key={call.call_id}
            className="bg-white rounded-3xl border border-red-100 p-6 shadow-sm flex justify-between items-center"
          >
            {/* LEFT */}
            <div className="flex items-center gap-5">
              <div className="bg-red-100 p-4 rounded-2xl">
                <PhoneCall size={28} className="text-red-500" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-red-500">
                  Table {call.table_number || call.table_id}
                </h2>
                <p className="text-gray-500 mt-1">
                  {call.reason ? `Reason: ${call.reason}` : "Customer is calling waiter"}
                </p>
              </div>
            </div>

            {/* ACKNOWLEDGE BUTTON */}
            <button
              onClick={() => acknowledgeCall(call.call_id)}
              disabled={acknowledging === call.call_id}
              className="bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white px-6 py-3 rounded-2xl font-semibold transition flex items-center gap-2"
            >
              {acknowledging === call.call_id ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <CheckCircle size={18} />
              )}
              Acknowledge
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManageCalls;