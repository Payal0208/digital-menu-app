import { useEffect, useState } from "react";

import {
  Package,
  AlertTriangle,
  Trash2,
  Plus,
  Boxes,
  TrendingUp
} from "lucide-react";

import axios from "../../api/axios";

const ManageStock = () => {

  // ======================================================
  // STATES
  // ======================================================

  const [stocks, setStocks] = useState([]);

  const [form, setForm] = useState({
    item: "",
    quantity: "",
    unit: "",
    minimum_stock: ""
  });

  // ======================================================
  // FETCH STOCKS FROM BACKEND
  // ======================================================

  const fetchStocks = async () => {

    try {

      const res = await axios.get("/stock");

      console.log("STOCK RESPONSE =>", res.data);

      setStocks(res.data || []);

    } catch (err) {

      console.log(err);

      alert("Failed To Load Stocks ❌");

    }

  };

  // ======================================================
  // LOAD STOCKS
  // ======================================================

  useEffect(() => {

    fetchStocks();

  }, []);

  // ======================================================
  // ADD STOCK
  // ======================================================

  const addStock = async () => {

    try {

      if (
        !form.item ||
        !form.quantity ||
        !form.unit ||
        !form.minimum_stock
      ) {

        return alert(
          "Please fill all fields ❌"
        );

      }

      await axios.post("/stock", {
        item_name: form.item,
        quantity: Number(form.quantity),
        unit: form.unit,
        minimum_stock: Number(form.minimum_stock)
      });

      alert(
        "Stock Added Successfully ✅"
      );

      setForm({
        item: "",
        quantity: "",
        unit: "",
        minimum_stock: ""
      });

      fetchStocks();

    } catch (err) {

      console.log(err);

      alert("Failed To Add Stock ❌");

    }

  };

  // ======================================================
  // DELETE STOCK
  // ======================================================

  const deleteStock = async (id) => {

    try {

      const confirmDelete = window.confirm(
        "Delete this stock item?"
      );

      if (!confirmDelete) return;

      await axios.delete(`/stock/${id}`);

      alert("Stock Deleted ✅");

      fetchStocks();

    } catch (err) {

      console.log(err);

      alert("Failed To Delete Stock ❌");

    }

  };

  // ======================================================
  // UPDATE QUANTITY
  // ======================================================

  const updateQuantity = async (
    id,
    action
  ) => {

    try {

      if (!id) {

        return alert(
          "Stock ID Missing ❌"
        );

      }

      await axios.patch(
        `/stock/${id}/quantity`,
        {
          action
        }
      );

      fetchStocks();

    } catch (err) {

      console.log(err);

      alert("Failed To Update Quantity ❌");

    }

  };

  // ======================================================
  // TOTAL STOCKS
  // ======================================================

  const totalItems =
    stocks.length;

  const lowStocks =
    stocks.filter(
      (stock) =>
        Number(stock.quantity) <=
        Number(stock.minimum_stock)
    ).length;

  const totalQuantity =
    stocks.reduce(
      (acc, item) =>
        acc + Number(item.quantity),
      0
    );

  return (

    <div className="bg-white rounded-3xl p-7 border border-red-100 shadow-sm">

      {/* ====================================================== */}
      {/* HEADER */}
      {/* ====================================================== */}

      <div className="flex justify-between items-center mb-8">

        <div>

          <h1 className="text-3xl font-bold text-red-500">
            Stock Management
          </h1>

          <p className="text-gray-500 mt-1">
            Manage restaurant inventory
          </p>

        </div>

      </div>

      {/* ====================================================== */}
      {/* STATS */}
      {/* ====================================================== */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

        {/* TOTAL ITEMS */}

        <div className="bg-red-50 rounded-3xl p-6 border border-red-100">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-gray-500 text-sm">
                Total Stock Items
              </p>

              <h2 className="text-4xl font-bold text-red-500 mt-2">

                {totalItems}

              </h2>

            </div>

            <Package
              size={40}
              className="text-red-400"
            />

          </div>

        </div>

        {/* LOW STOCK */}

        <div className="bg-orange-50 rounded-3xl p-6 border border-orange-100">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-gray-500 text-sm">
                Low Stock Alerts
              </p>

              <h2 className="text-4xl font-bold text-orange-500 mt-2">

                {lowStocks}

              </h2>

            </div>

            <AlertTriangle
              size={40}
              className="text-orange-400"
            />

          </div>

        </div>

        {/* TOTAL QUANTITY */}

        <div className="bg-green-50 rounded-3xl p-6 border border-green-100">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-gray-500 text-sm">
                Total Quantity
              </p>

              <h2 className="text-4xl font-bold text-green-500 mt-2">

                {totalQuantity}

              </h2>

            </div>

            <Boxes
              size={40}
              className="text-green-400"
            />

          </div>

        </div>

      </div>

      {/* ====================================================== */}
      {/* ADD STOCK FORM */}
      {/* ====================================================== */}

      <div className="bg-[#fffafa] border border-red-100 rounded-3xl p-6 mb-8">

        <h2 className="text-2xl font-bold text-red-500 mb-5">

          Add New Stock

        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

          {/* ITEM */}

          <input
            type="text"
            placeholder="Stock Item"
            value={form.item}
            onChange={(e) =>
              setForm({
                ...form,
                item: e.target.value
              })
            }
            className="border border-red-100 p-4 rounded-2xl outline-none"
          />

          {/* QUANTITY */}

          <input
            type="number"
            placeholder="Quantity"
            value={form.quantity}
            onChange={(e) =>
              setForm({
                ...form,
                quantity: e.target.value
              })
            }
            className="border border-red-100 p-4 rounded-2xl outline-none"
          />

          {/* UNIT */}

          <select
            value={form.unit}
            onChange={(e) =>
              setForm({
                ...form,
                unit: e.target.value
              })
            }
            className="border border-red-100 p-4 rounded-2xl outline-none"
          >

            <option value="">
              Select Unit
            </option>

            <option value="Kg">
              Kg
            </option>

            <option value="Gram">
              Gram
            </option>

            <option value="Liter">
              Liter
            </option>

            <option value="Pieces">
              Pieces
            </option>

            <option value="Packets">
              Packets
            </option>

          </select>

          {/* MINIMUM STOCK */}

          <input
            type="number"
            placeholder="Minimum Stock"
            value={form.minimum_stock}
            onChange={(e) =>
              setForm({
                ...form,
                minimum_stock:
                  e.target.value
              })
            }
            className="border border-red-100 p-4 rounded-2xl outline-none"
          />

        </div>

        {/* BUTTON */}

        <button
          onClick={addStock}
          className="mt-6 bg-red-500 hover:bg-red-600 transition text-white px-6 py-4 rounded-2xl flex items-center gap-2"
        >

          <Plus size={18} />

          Add Stock

        </button>

      </div>

      {/* ====================================================== */}
      {/* STOCK LIST */}
      {/* ====================================================== */}

      <div className="space-y-5">

        {stocks.map((stock) => (

          <div
            key={stock.id}
            className={`rounded-3xl p-6 border flex flex-col md:flex-row md:items-center md:justify-between gap-5 ${
              Number(stock.quantity) <=
              Number(stock.minimum_stock)
                ? "border-orange-200 bg-orange-50"
                : "border-red-100 bg-white"
            }`}
          >

            {/* LEFT */}

            <div>

              <div className="flex items-center gap-3">

                <h2 className="text-2xl font-bold">

                  {stock.item_name}

                </h2>

                {Number(stock.quantity) <=
                  Number(stock.minimum_stock) && (

                  <span className="bg-orange-500 text-white text-xs px-3 py-1 rounded-full">

                    Low Stock

                  </span>

                )}

              </div>

              <p className="text-gray-500 mt-2">

                Minimum Required:
                {" "}
                {stock.minimum_stock}
                {" "}
                {stock.unit}

              </p>

            </div>

            {/* CENTER */}

            <div className="flex items-center gap-4">

              <button
                onClick={() =>
                  updateQuantity(
                    stock.id,
                    "decrease"
                  )
                }
                className="w-10 h-10 rounded-xl bg-red-100 text-red-500 text-xl font-bold"
              >
                -
              </button>

              <div className="text-center">

                <h2 className="text-3xl font-bold text-red-500">

                  {stock.quantity}

                </h2>

                <p className="text-gray-500 text-sm">

                  {stock.unit}

                </p>

              </div>

              <button
                onClick={() =>
                  updateQuantity(
                    stock.id,
                    "increase"
                  )
                }
                className="w-10 h-10 rounded-xl bg-green-100 text-green-500 text-xl font-bold"
              >
                +
              </button>

            </div>

            {/* RIGHT */}

            <div className="flex items-center gap-3">

              <div className="bg-green-100 p-3 rounded-2xl">

                <TrendingUp
                  size={22}
                  className="text-green-600"
                />

              </div>

              <button
                onClick={() =>
                  deleteStock(stock.id)
                }
                className="bg-red-100 hover:bg-red-500 hover:text-white transition p-3 rounded-2xl"
              >

                <Trash2 size={20} />

              </button>

            </div>

          </div>

        ))}

      </div>

      {/* ====================================================== */}
      {/* EMPTY STATE */}
      {/* ====================================================== */}

      {stocks.length === 0 && (

        <div className="text-center py-16">

          <Package
            size={70}
            className="mx-auto text-red-300 mb-5"
          />

          <h2 className="text-2xl font-bold text-gray-700">

            No Stock Items Found

          </h2>

          <p className="text-gray-500 mt-2">

            Add your first stock item

          </p>

        </div>

      )}

    </div>

  );

};

export default ManageStock;