import { useEffect, useState } from "react";

import {
  Percent,
  Tag
} from "lucide-react";

import axios from "../../api/axios";

const Discount = () => {

  // ============================================
  // STATES
  // ============================================

  const [menu, setMenu] = useState([]);

  const [selectedDish, setSelectedDish] =
    useState("");

  const [percentage, setPercentage] =
    useState("");

  // ============================================
  // HELPER: safely extract array from API response
  // ============================================

  const extractArray = (data) => {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.data)) return data.data;
    if (data && Array.isArray(data.menu)) return data.menu;
    if (data && Array.isArray(data.items)) return data.items;
    console.warn("Unexpected API response shape:", data);
    return [];
  };

  // ============================================
  // FETCH MENU
  // ============================================

  const fetchMenu = async () => {

    try {

      const res = await axios.get("/menu");

      setMenu(extractArray(res.data));

    } catch (err) {

      console.log(err);
      setMenu([]);

    }

  };

  useEffect(() => {

    fetchMenu();

  }, []);

  // ============================================
  // APPLY DISCOUNT
  // ============================================

  const applyDiscount = async () => {

    try {

      if (!selectedDish || !percentage) {

        return alert(
          "Please fill all fields"
        );

      }

      await axios.put(
        `/menu/discount/${selectedDish}`,
        {
          discount_percentage: percentage
        }
      );

      alert(
        "Discount Applied Successfully ✅"
      );

      setSelectedDish("");
      setPercentage("");

      fetchMenu();

    } catch (err) {

      console.log(err);

      alert(
        "Failed To Apply Discount ❌"
      );

    }

  };

  return (

    <div className="bg-white rounded-3xl p-7 border border-red-100">

      {/* HEADER */}

      <div className="mb-7">

        <h1 className="text-3xl font-bold text-red-500">
          Discount Management
        </h1>

        <p className="text-gray-500 mt-1">
          Apply discounts on menu items
        </p>

      </div>

      {/* FORM */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* SELECT DISH */}

        <select
          value={selectedDish}
          onChange={(e) =>
            setSelectedDish(e.target.value)
          }
          className="border border-red-100 rounded-2xl p-4 outline-none"
        >

          <option value="">
            Select Dish
          </option>

          {menu.map((dish) => (

            <option
              key={dish.id}
              value={dish.id}
            >
              {dish.name}
            </option>

          ))}

        </select>

        {/* PERCENTAGE */}

        <input
          type="number"
          placeholder="Discount Percentage"
          value={percentage}
          onChange={(e) =>
            setPercentage(e.target.value)
          }
          className="border border-red-100 rounded-2xl p-4 outline-none"
        />

      </div>

      {/* BUTTON */}

      <button
        onClick={applyDiscount}
        className="mt-5 bg-red-500 hover:bg-red-600 text-white px-6 py-4 rounded-2xl flex items-center gap-2"
      >

        <Percent size={18} />

        Apply Discount

      </button>

      {/* DISCOUNT LIST */}

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">

        {menu
          .filter(
            (dish) =>
              Number(
                dish.discount_percentage
              ) > 0
          )
          .map((dish) => {

            const discountedPrice =
              dish.price -
              (
                dish.price *
                dish.discount_percentage
              ) / 100;

            return (

              <div
                key={dish.id}
                className="border border-red-100 rounded-3xl p-5 bg-[#fffafa]"
              >

                <div className="flex justify-between items-center">

                  <div>

                    <h2 className="text-xl font-bold">
                      {dish.name}
                    </h2>

                    <p className="text-gray-500 text-sm mt-1">
                      {dish.discount_percentage}% OFF
                    </p>

                  </div>

                  <div className="bg-red-100 p-3 rounded-2xl">

                    <Tag
                      className="text-red-500"
                    />

                  </div>

                </div>

                {/* PRICE */}

                <div className="mt-5 flex items-center gap-3">

                  <span className="text-gray-400 line-through text-lg">
                    ₹{dish.price}
                  </span>

                  <span className="text-2xl font-bold text-green-600">
                    ₹{discountedPrice}
                  </span>

                </div>

              </div>

            );

          })}

      </div>

    </div>

  );

};

export default Discount;
