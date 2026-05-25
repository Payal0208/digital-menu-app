// src/pages/master/ManageMenu.jsx

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Trash2,
  Salad,
  Soup,
  X,
  ImagePlus,
  Percent,
  CheckCircle,
  XCircle,
  Wine,
  UtensilsCrossed,
  Tag,
  AlertTriangle,
  Pencil,
} from "lucide-react";
import axios from "../../api/axios";

// ============================================================
// DIET TYPE OPTIONS
// ============================================================

const DIET_TYPE_OPTIONS = [
  {
    key: "all",
    label: "All (Veg + Non-Veg)",
    emoji: "🍽️",
    desc: "Shown for all diet filters"
  },
  {
    key: "veg",
    label: "Veg Only",
    emoji: "🟢",
    desc: "Only shown when Veg filter is active"
  },
  {
    key: "nonveg",
    label: "Non-Veg Only",
    emoji: "🔴",
    desc: "Only shown when Non-Veg filter is active"
  },
  {
    key: "egg",
    label: "Egg",
    emoji: "🥚",
    desc: "Only shown when Egg filter is active"
  },
];

// ============================================================
// EMPTY MENU FORM (used for reset)
// ============================================================

const EMPTY_MENU_FORM = {
  name: "",
  description: "",
  category_id: "",
  price: "",
  taste_profile: "",
  nutrition_calories: "",
  nutrition_protein: "",
  nutrition_carbs: "",
  nutrition_fat: "",
  allergens: "",
  spice_level: "",
  portion_size: "",
  prep_time: "",
  is_veg: false,
  is_trending: false,
  is_recommended: false,
  is_available: true,
  image: null,
  preview: ""
};

// ============================================================
// MAIN COMPONENT
// ============================================================

const ManageMenu = () => {

  // ==================================================
  // STATES
  // ==================================================

  const [menu, setMenu] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);

  // ── Edit dish state ──
  // editingDish = dish object being edited | null (means "Add" mode)
  const [editingDish, setEditingDish] = useState(null);

  // ── NEW: error modal for blocked category deletion ──
  const [deletionError, setDeletionError] = useState(null);
  // deletionError = { categoryId, categoryName, message } | null

  // Category form
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    category_type: "dine",
    diet_type: "all",
    restaurant_id: 1
  });

  // ==================================================
  // MENU FORM
  // ==================================================

  const [menuForm, setMenuForm] = useState(EMPTY_MENU_FORM);

  // ==================================================
  // HELPER: safely extract array from API response
  // ==================================================

  const extractArray = (data) => {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.data)) return data.data;
    if (data && Array.isArray(data.menu)) return data.menu;
    if (data && Array.isArray(data.items)) return data.items;
    console.warn("Unexpected API response shape:", data);
    return [];
  };

  // ==================================================
  // FETCH MENU
  // ==================================================

  const fetchMenu = async () => {
    try {
      const res = await axios.get("/menu");
      setMenu(extractArray(res.data));
    } catch (err) {
      console.log(err);
      setMenu([]);
    }
  };

  // ==================================================
  // FETCH CATEGORIES
  // ==================================================

  const fetchCategories = async () => {
    try {
      const res = await axios.get("/categories");
      setCategories(extractArray(res.data));
    } catch (err) {
      console.log(err);
      setCategories([]);
    }
  };

  // ==================================================
  // LOAD DATA ON MOUNT
  // ==================================================

  useEffect(() => {
    fetchMenu();
    fetchCategories();
  }, []);

  // ==================================================
  // CREATE CATEGORY
  // ==================================================

  const createCategory = async () => {
    if (!categoryForm.name.trim()) {
      alert("Please enter a category name");
      return;
    }
    try {
      await axios.post("/categories", categoryForm);
      alert("Category Added Successfully ✅");
      setShowCategoryModal(false);
      setCategoryForm({ name: "", category_type: "dine", diet_type: "all", restaurant_id: 1 });
      fetchCategories();
    } catch (err) {
      console.log(err);
      alert("Failed To Add Category ❌");
    }
  };

  // ==================================================
  // DELETE CATEGORY
  // ── Shows a friendly explanation when items exist,
  //    instead of a generic "Failed" alert.
  // ==================================================

  const deleteCategory = async (id) => {
    const cat = categories.find((c) => c.id === id);
    const catName = cat?.name || "this category";

    const confirmed = window.confirm(
      `Delete "${catName}"?\n\nThis will fail if any menu items are still assigned to it.`
    );
    if (!confirmed) return;

    try {
      await axios.delete(`/categories/${id}`);
      fetchCategories();
    } catch (err) {
      console.error("deleteCategory error:", err);

      // ── Extract the real server message ──
      const serverMessage =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Something went wrong.";

      const status = err?.response?.status;

      if (status === 400) {
        // Server blocked it — menu items exist in this category
        setDeletionError({
          categoryId: id,
          categoryName: catName,
          message: serverMessage,
        });
      } else {
        alert(`Failed To Delete Category ❌\n\n${serverMessage}`);
      }
    }
  };

  // ==================================================
  // FORCE DELETE CATEGORY — deletes all dishes first,
  // then removes the category.
  // ==================================================

  const forceDeleteCategory = async () => {
    if (!deletionError) return;
    const { categoryId, categoryName } = deletionError;

    const confirmed = window.confirm(
      `⚠️ This will PERMANENTLY DELETE all menu items inside "${categoryName}", then delete the category.\n\nAre you absolutely sure?`
    );
    if (!confirmed) return;

    try {
      // 1. Delete all dishes in this category
      const dishesInCat = menu.filter(
        (d) => String(d.category_id) === String(categoryId)
      );
      await Promise.all(
        dishesInCat.map((d) => axios.delete(`/menu/${d.id}`))
      );

      // 2. Now delete the (empty) category
      await axios.delete(`/categories/${categoryId}`);

      setDeletionError(null);
      await fetchMenu();
      await fetchCategories();
      alert(`"${categoryName}" and all its dishes have been deleted. ✅`);
    } catch (err) {
      console.error("forceDeleteCategory error:", err);
      alert("Failed to force-delete. Please try again.");
    }
  };

  // ==================================================
  // OPEN ADD MODAL
  // ==================================================

  const openAddModal = () => {
    setEditingDish(null);
    setMenuForm(EMPTY_MENU_FORM);
    setShowMenuModal(true);
  };

  // ==================================================
  // OPEN EDIT MODAL — pre-fill form with dish data
  // ==================================================

  const openEditModal = (dish) => {
    setEditingDish(dish);
    setMenuForm({
      name:                dish.name                || "",
      description:         dish.description         || "",
      category_id:         dish.category_id         || "",
      price:               dish.price               || "",
      taste_profile:       dish.taste_profile       || "",
      nutrition_calories:  dish.nutrition_calories  || "",
      nutrition_protein:   dish.nutrition_protein   || "",
      nutrition_carbs:     dish.nutrition_carbs     || "",
      nutrition_fat:       dish.nutrition_fat       || "",
      allergens:           dish.allergens           || "",
      spice_level:         dish.spice_level         || "",
      portion_size:        dish.portion_size        || "",
      prep_time:           dish.prep_time           || "",
      is_veg:              dish.is_veg === 1 || dish.is_veg === true,
      is_trending:         dish.is_trending === 1 || dish.is_trending === true,
      is_recommended:      dish.is_recommended === 1 || dish.is_recommended === true,
      is_available:        dish.is_available === 1 || dish.is_available === true,
      image:               null,      // new file if user picks one
      preview:             dish.image_url
                             ? `http://localhost:5000/${dish.image_url.replace(/^\//, "")}`
                             : ""
    });
    setShowMenuModal(true);
  };

  // ==================================================
  // CLOSE MODAL
  // ==================================================

  const closeMenuModal = () => {
    setShowMenuModal(false);
    setEditingDish(null);
    setMenuForm(EMPTY_MENU_FORM);
  };

  // ==================================================
  // CREATE DISH
  // ==================================================

  const createDish = async () => {
    try {
      const formData = new FormData();
      formData.append("name",                menuForm.name);
      formData.append("description",         menuForm.description);
      formData.append("category_id",         menuForm.category_id);
      formData.append("price",               menuForm.price);
      formData.append("taste_profile",       menuForm.taste_profile);
      formData.append("nutrition_calories",  menuForm.nutrition_calories);
      formData.append("nutrition_protein",   menuForm.nutrition_protein);
      formData.append("nutrition_carbs",     menuForm.nutrition_carbs);
      formData.append("nutrition_fat",       menuForm.nutrition_fat);
      formData.append("allergens",           menuForm.allergens);
      formData.append("spice_level",         menuForm.spice_level);
      formData.append("portion_size",        menuForm.portion_size);
      formData.append("prep_time",           menuForm.prep_time);
      formData.append("is_veg",              menuForm.is_veg);
      formData.append("is_trending",         menuForm.is_trending);
      formData.append("is_recommended",      menuForm.is_recommended);
      formData.append("is_available",        menuForm.is_available ? 1 : 0);
      if (menuForm.image) {
        formData.append("image", menuForm.image);
      }

      await axios.post("/menu", formData);
      alert("Dish Added Successfully ✅");
      closeMenuModal();
      fetchMenu();
    } catch (err) {
      console.log(err);
      alert("Failed To Add Dish ❌");
    }
  };

  // ==================================================
  // UPDATE DISH
  // ==================================================

  const updateDish = async () => {
    try {
      const formData = new FormData();
      formData.append("name",                menuForm.name);
      formData.append("description",         menuForm.description);
      formData.append("category_id",         menuForm.category_id);
      formData.append("price",               menuForm.price);
      formData.append("taste_profile",       menuForm.taste_profile);
      formData.append("nutrition_calories",  menuForm.nutrition_calories);
      formData.append("nutrition_protein",   menuForm.nutrition_protein);
      formData.append("nutrition_carbs",     menuForm.nutrition_carbs);
      formData.append("nutrition_fat",       menuForm.nutrition_fat);
      formData.append("allergens",           menuForm.allergens);
      formData.append("spice_level",         menuForm.spice_level);
      formData.append("portion_size",        menuForm.portion_size);
      formData.append("prep_time",           menuForm.prep_time);
      formData.append("is_veg",              menuForm.is_veg);
      formData.append("is_trending",         menuForm.is_trending);
      formData.append("is_recommended",      menuForm.is_recommended);
      formData.append("is_available",        menuForm.is_available ? 1 : 0);
      // Only send image if user picked a new one
      if (menuForm.image) {
        formData.append("image", menuForm.image);
      }

      await axios.put(`/menu/${editingDish.id}`, formData);
      alert("Dish Updated Successfully ✅");
      closeMenuModal();
      fetchMenu();
    } catch (err) {
      console.log(err);
      alert("Failed To Update Dish ❌");
    }
  };

  // ==================================================
  // DELETE DISH
  // ==================================================

  const deleteDish = async (id) => {
    const confirmDelete = window.confirm("Delete this dish?");
    if (!confirmDelete) return;
    try {
      await axios.delete(`/menu/${id}`);
      fetchMenu();
    } catch (err) {
      console.log(err);
      alert("Failed To Delete Dish ❌");
    }
  };

  // ==================================================
  // TOGGLE DISH AVAILABILITY
  // ==================================================

  const toggleAvailability = async (dish) => {
    const newStatus = dish.is_available === 1 ? 0 : 1;
    const actionText = newStatus === 1 ? "available" : "unavailable";
    const confirmToggle = window.confirm(
      `Are you sure you want to mark "${dish.name}" as ${actionText}?`
    );
    if (!confirmToggle) return;
    setAvailabilityLoading(true);
    try {
      await axios.patch(`/menu/${dish.id}/availability`, { is_available: newStatus });
      await fetchMenu();
      alert(`Dish marked as ${actionText} successfully!`);
    } catch (err) {
      console.error("Error toggling availability:", err);
      alert("Failed to update dish availability. Please try again.");
    } finally {
      setAvailabilityLoading(false);
    }
  };

  // ==================================================
  // SPLIT CATEGORIES: Bar vs Dine-In
  // ==================================================

  const barCategories  = categories.filter((c) => c.category_type === "bar");
  const dineCategories = categories.filter((c) => c.category_type !== "bar");

  // ==================================================
  // HELPERS
  // ==================================================

  const getDietBadgeClass = (dt) => {
    if (dt === "veg")    return "bg-green-50 border-green-200 text-green-700";
    if (dt === "nonveg") return "bg-red-50 border-red-200 text-red-700";
    if (dt === "egg")    return "bg-yellow-50 border-yellow-200 text-yellow-700";
    return "bg-gray-50 border-gray-200 text-gray-600";
  };

  const getDietEmoji = (dt) => {
    if (dt === "veg")    return "🟢";
    if (dt === "nonveg") return "🔴";
    if (dt === "egg")    return "🥚";
    return "🍽️";
  };

  // ==================================================
  // UI
  // ==================================================

  return (
    <div className="bg-white rounded-3xl p-7 shadow-sm border border-red-100">

      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <div className="flex justify-between items-center mb-7 flex-wrap gap-3">
        <div>
          <h2 className="text-3xl font-bold text-red-500">Menu Management</h2>
          <p className="text-gray-500 mt-1">Manage restaurant dishes & categories</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowCategoryModal(true)}
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-2xl flex items-center gap-2"
          >
            <Tag size={18} />
            Add Category
          </button>
          <button
            onClick={openAddModal}
            className="bg-red-500 hover:bg-red-600 text-white px-5 py-3 rounded-2xl flex items-center gap-2"
          >
            <Plus size={18} />
            Add Dish
          </button>
        </div>
      </div>

      {/* ================================================== */}
      {/* CATEGORIES SECTION */}
      {/* ================================================== */}

      <div className="mb-8">
        <h3 className="text-xl font-bold text-gray-700 mb-4 flex items-center gap-2">
          <Tag size={18} className="text-orange-500" />
          Categories
        </h3>

        {/* BAR CATEGORIES */}
        <div className="mb-5">
          <p className="text-sm font-bold text-orange-500 uppercase tracking-widest mb-2 flex items-center gap-1">
            <Wine size={14} /> Bar
          </p>
          <div className="flex flex-wrap gap-2">
            {barCategories.length === 0 && (
              <span className="text-sm text-gray-400 italic">No bar categories yet</span>
            )}
            {barCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center gap-2 bg-orange-50 border border-orange-200 text-orange-700 px-3 py-1.5 rounded-full text-sm font-semibold"
              >
                <span>{cat.name}</span>
                <button
                  onClick={() => deleteCategory(cat.id)}
                  className="text-orange-400 hover:text-red-500 transition"
                  title="Delete category"
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* DINE-IN CATEGORIES */}
        <div>
          <p className="text-sm font-bold text-green-600 uppercase tracking-widest mb-3 flex items-center gap-1">
            <UtensilsCrossed size={14} /> Dine-In
          </p>

          {dineCategories.length === 0 && (
            <span className="text-sm text-gray-400 italic">No dine-in categories yet</span>
          )}

          {["all", "veg", "nonveg", "egg"].map((dt) => {
            const group = dineCategories.filter((c) => (c.diet_type || "all") === dt);
            if (group.length === 0) return null;
            const opt = DIET_TYPE_OPTIONS.find((o) => o.key === dt);
            return (
              <div key={dt} className="mb-3">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                  {opt.emoji} {opt.label}
                </p>
                <div className="flex flex-wrap gap-2">
                  {group.map((cat) => (
                    <div
                      key={cat.id}
                      className={`flex items-center gap-1.5 border px-3 py-1.5 rounded-full text-sm font-semibold ${getDietBadgeClass(dt)}`}
                    >
                      <span>{cat.name}</span>
                      <button
                        onClick={() => deleteCategory(cat.id)}
                        className="hover:text-red-500 transition opacity-60 hover:opacity-100"
                        title="Delete category"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ================================================== */}
      {/* EMPTY STATE */}
      {/* ================================================== */}

      {menu.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <Salad size={48} className="mx-auto mb-3 opacity-40" />
          <p className="text-lg font-medium">No dishes found</p>
          <p className="text-sm mt-1">Add your first dish using the button above</p>
        </div>
      )}

      {/* ================================================== */}
      {/* MENU GRID */}
      {/* ================================================== */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {menu.map((dish) => {

          const originalPrice = Number(dish.price);
          const discount = Number(dish.discount_percentage || 0);
          const finalPrice = originalPrice - (originalPrice * discount) / 100;
          const isAvailable = dish.is_available === 1 || dish.is_available === true;

          return (
            <motion.div
              key={dish.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-[#fffafa] border rounded-3xl overflow-hidden relative transition-all ${
                !isAvailable ? "border-red-300 opacity-75" : "border-red-100"
              }`}
            >
              {/* DISCOUNT BADGE */}
              {discount > 0 && isAvailable && (
                <div className="absolute top-4 left-4 z-10 bg-red-500 text-white px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
                  <Percent size={14} />
                  <span className="text-sm font-bold">{discount}% OFF</span>
                </div>
              )}

              {/* OUT OF STOCK BADGE */}
              {!isAvailable && (
                <div className="absolute top-4 right-4 z-10 bg-gray-800 text-white px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
                  <XCircle size={14} />
                  <span className="text-sm font-bold">Out of Stock</span>
                </div>
              )}

              {/* IMAGE */}
              <img
                src={
                  dish.image_url
                    ? `http://localhost:5000/${dish.image_url.replace(/^\//, "")}`
                    : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c"
                }
                alt={dish.name}
                className={`w-full h-60 object-cover ${!isAvailable ? "grayscale" : ""}`}
              />

              {/* CONTENT */}
              <div className="p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="font-bold text-2xl">{dish.name}</h2>
                    <p className="text-sm text-gray-500 mt-1">{dish.category_name}</p>
                  </div>

                  {/* EDIT + DELETE BUTTONS */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditModal(dish)}
                      className="bg-blue-100 hover:bg-blue-500 hover:text-white p-2 rounded-xl transition"
                      title="Edit dish"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => deleteDish(dish.id)}
                      className="bg-red-100 hover:bg-red-500 hover:text-white p-2 rounded-xl transition"
                      title="Delete dish"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <p className="text-gray-500 text-sm mt-4 leading-6">{dish.description}</p>

                {/* PRICE */}
                <div className="flex items-center justify-between mt-5">
                  <div>
                    {discount > 0 && isAvailable ? (
                      <div>
                        <div className="flex items-center gap-3">
                          <h2 className="text-2xl font-bold text-red-500">₹{finalPrice}</h2>
                          <span className="text-gray-400 line-through text-lg">₹{originalPrice}</span>
                        </div>
                        <p className="text-green-600 text-sm font-semibold mt-1">
                          You Save ₹{(originalPrice - finalPrice).toFixed(0)}
                        </p>
                      </div>
                    ) : (
                      <h2 className={`text-2xl font-bold ${isAvailable ? "text-red-500" : "text-gray-400"}`}>
                        ₹{originalPrice}
                      </h2>
                    )}
                  </div>

                  {dish.is_veg ? (
                    <div className="flex items-center gap-1 text-green-600 text-sm font-semibold">
                      <Salad size={16} /> Veg
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-red-500 text-sm font-semibold">
                      <Soup size={16} /> Non-Veg
                    </div>
                  )}
                </div>

                {/* TAGS + AVAILABILITY TOGGLE */}
                <div className="flex flex-wrap gap-2 mt-5">
                  {dish.is_trending == 1 && isAvailable && (
                    <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-xs font-semibold">
                      Trending
                    </span>
                  )}
                  {dish.is_recommended == 1 && isAvailable && (
                    <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-semibold">
                      Recommended
                    </span>
                  )}
                  <button
                    onClick={() => toggleAvailability(dish)}
                    disabled={availabilityLoading}
                    className={`ml-auto flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold transition ${
                      isAvailable
                        ? "bg-red-100 text-red-600 hover:bg-red-200"
                        : "bg-green-100 text-green-600 hover:bg-green-200"
                    }`}
                  >
                    {isAvailable ? (
                      <><XCircle size={12} /> Mark Unavailable</>
                    ) : (
                      <><CheckCircle size={12} /> Mark Available</>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ================================================== */}
      {/* DELETION BLOCKED ERROR MODAL                       */}
      {/* Shows when server returns 400 (items exist)        */}
      {/* ================================================== */}

      {deletionError && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl"
          >
            {/* Icon */}
            <div className="flex justify-center mb-5">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
                <AlertTriangle size={32} className="text-amber-500" />
              </div>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold text-gray-800 text-center mb-2">
              Cannot Delete Category
            </h2>

            {/* Server message */}
            <p className="text-center text-gray-500 mb-1">
              <span className="font-semibold text-gray-700">"{deletionError.categoryName}"</span>
            </p>
            <p className="text-center text-red-500 text-sm font-medium mb-6">
              {deletionError.message}
            </p>

            {/* What the user can do */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 text-sm text-amber-800 leading-relaxed">
              <p className="font-bold mb-1">To delete this category you have two options:</p>
              <ol className="list-decimal list-inside space-y-1 text-amber-700">
                <li>
                  Manually delete or reassign all dishes in <strong>"{deletionError.categoryName}"</strong> first, then try deleting the category again.
                </li>
                <li>
                  Click <strong>"Force Delete"</strong> below — this will <span className="text-red-600 font-bold">permanently delete all dishes</span> in this category and then delete the category.
                </li>
              </ol>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-3">
              <button
                onClick={forceDeleteCategory}
                className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-2 transition"
              >
                <Trash2 size={16} />
                Force Delete (Remove All Dishes Too)
              </button>
              <button
                onClick={() => setDeletionError(null)}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-2xl font-semibold transition"
              >
                Cancel — I'll Handle It Manually
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ================================================== */}
      {/* ADD CATEGORY MODAL */}
      {/* ================================================== */}

      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-8">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-orange-500">Add Category</h2>
              <button onClick={() => setShowCategoryModal(false)} className="bg-red-100 p-2 rounded-xl">
                <X />
              </button>
            </div>

            {/* CATEGORY NAME */}
            <input
              type="text"
              placeholder="Category Name (e.g. Veg Starters)"
              value={categoryForm.name}
              onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
              className="w-full border border-orange-200 rounded-2xl p-4 outline-none mb-5"
            />

            {/* BAR / DINE-IN TOGGLE */}
            <p className="text-sm font-bold text-gray-600 mb-3">Category Type</p>
            <div className="flex gap-3 mb-6">
              <button
                onClick={() => setCategoryForm({ ...categoryForm, category_type: "bar", diet_type: "all" })}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm transition-all ${
                  categoryForm.category_type === "bar"
                    ? "bg-orange-500 text-white shadow-md"
                    : "bg-gray-100 text-gray-500 hover:bg-orange-50"
                }`}
              >
                <Wine size={16} /> BAR
              </button>
              <button
                onClick={() => setCategoryForm({ ...categoryForm, category_type: "dine" })}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm transition-all ${
                  categoryForm.category_type === "dine"
                    ? "bg-green-500 text-white shadow-md"
                    : "bg-gray-100 text-gray-500 hover:bg-green-50"
                }`}
              >
                <UtensilsCrossed size={16} /> DINE-IN
              </button>
            </div>

            {/* DIET TYPE — only for Dine-In */}
            {categoryForm.category_type === "dine" && (
              <>
                <p className="text-sm font-bold text-gray-600 mb-1">
                  Diet Type
                  <span className="text-gray-400 font-normal ml-1">
                    (controls which filter shows this category)
                  </span>
                </p>
                <p className="text-xs text-gray-400 mb-3">
                  Example: "Veg Starters" → Veg Only. "Non-Veg Starters" → Non-Veg Only. "Desserts" → All.
                </p>
                <div className="grid grid-cols-2 gap-2 mb-6">
                  {DIET_TYPE_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => setCategoryForm({ ...categoryForm, diet_type: opt.key })}
                      className={`flex flex-col items-start px-4 py-3 rounded-2xl border-2 text-left transition-all ${
                        categoryForm.diet_type === opt.key
                          ? opt.key === "veg"
                            ? "border-green-500 bg-green-50"
                            : opt.key === "nonveg"
                            ? "border-red-500 bg-red-50"
                            : opt.key === "egg"
                            ? "border-yellow-500 bg-yellow-50"
                            : "border-gray-400 bg-gray-50"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                    >
                      <span className="text-lg mb-0.5">{opt.emoji}</span>
                      <span className="text-sm font-bold text-gray-700">{opt.label}</span>
                      <span className="text-[10px] text-gray-400 leading-tight mt-0.5">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* SUBMIT */}
            <button
              onClick={createCategory}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white py-4 rounded-2xl text-lg font-semibold transition"
            >
              Add Category
            </button>
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* ADD / EDIT DISH MODAL                              */}
      {/* Title and submit button change based on mode       */}
      {/* ================================================== */}

      {showMenuModal && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
          <div className="bg-white w-full max-w-4xl rounded-3xl p-8 overflow-y-auto max-h-[95vh]">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-red-500">
                {editingDish ? "Edit Dish" : "Add New Dish"}
              </h2>
              <button onClick={closeMenuModal} className="bg-red-100 p-2 rounded-xl">
                <X />
              </button>
            </div>

            {/* BASIC DETAILS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <input
                type="text"
                placeholder="Dish Name"
                value={menuForm.name}
                onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                className="border border-red-100 rounded-2xl p-4 outline-none"
              />
              <input
                type="number"
                placeholder="Price"
                value={menuForm.price}
                onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                className="border border-red-100 rounded-2xl p-4 outline-none"
              />

              {/* CATEGORY SELECT */}
              <select
                value={menuForm.category_id}
                onChange={(e) => setMenuForm({ ...menuForm, category_id: e.target.value })}
                className="border border-red-100 rounded-2xl p-4 outline-none"
              >
                <option value="">Select Category</option>
                {dineCategories.length > 0 && (
                  <optgroup label="🍽 Dine-In">
                    {dineCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </optgroup>
                )}
                {barCategories.length > 0 && (
                  <optgroup label="🍷 Bar">
                    {barCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </optgroup>
                )}
              </select>

              <input
                type="number"
                placeholder="Preparation Time (Min)"
                value={menuForm.prep_time}
                onChange={(e) => setMenuForm({ ...menuForm, prep_time: e.target.value })}
                className="border border-red-100 rounded-2xl p-4 outline-none"
              />
            </div>

            <textarea
              placeholder="Dish Description"
              rows="4"
              value={menuForm.description}
              onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
              className="w-full border border-red-100 rounded-2xl p-4 outline-none mt-5"
            />

            {/* EXTRA DETAILS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
              <input
                type="text"
                placeholder="Taste Profile"
                value={menuForm.taste_profile}
                onChange={(e) => setMenuForm({ ...menuForm, taste_profile: e.target.value })}
                className="border border-red-100 rounded-2xl p-4 outline-none"
              />
              <input
                type="number"
                placeholder="Spice Level (1-5)"
                value={menuForm.spice_level}
                onChange={(e) => setMenuForm({ ...menuForm, spice_level: e.target.value })}
                className="border border-red-100 rounded-2xl p-4 outline-none"
              />
              <input
                type="text"
                placeholder="Portion Size"
                value={menuForm.portion_size}
                onChange={(e) => setMenuForm({ ...menuForm, portion_size: e.target.value })}
                className="border border-red-100 rounded-2xl p-4 outline-none"
              />
              <input
                type="text"
                placeholder="Allergens"
                value={menuForm.allergens}
                onChange={(e) => setMenuForm({ ...menuForm, allergens: e.target.value })}
                className="border border-red-100 rounded-2xl p-4 outline-none"
              />
            </div>

            {/* NUTRITION */}
            <div className="mt-8">
              <h3 className="text-2xl font-bold text-red-500 mb-5">Nutrition Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <input
                  type="number"
                  placeholder="Calories"
                  value={menuForm.nutrition_calories}
                  onChange={(e) => setMenuForm({ ...menuForm, nutrition_calories: e.target.value })}
                  className="border border-red-100 rounded-2xl p-4 outline-none"
                />
                <input
                  type="number"
                  placeholder="Protein"
                  value={menuForm.nutrition_protein}
                  onChange={(e) => setMenuForm({ ...menuForm, nutrition_protein: e.target.value })}
                  className="border border-red-100 rounded-2xl p-4 outline-none"
                />
                <input
                  type="number"
                  placeholder="Carbs"
                  value={menuForm.nutrition_carbs}
                  onChange={(e) => setMenuForm({ ...menuForm, nutrition_carbs: e.target.value })}
                  className="border border-red-100 rounded-2xl p-4 outline-none"
                />
                <input
                  type="number"
                  placeholder="Fat"
                  value={menuForm.nutrition_fat}
                  onChange={(e) => setMenuForm({ ...menuForm, nutrition_fat: e.target.value })}
                  className="border border-red-100 rounded-2xl p-4 outline-none"
                />
              </div>
            </div>

            {/* IMAGE UPLOAD */}
            <div className="mt-6">
              <label className="border-2 border-dashed border-red-200 rounded-3xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-red-50 transition">
                <ImagePlus size={40} className="text-red-400 mb-3" />
                <p className="font-semibold text-gray-600">
                  {editingDish ? "Upload New Image (leave empty to keep current)" : "Upload Dish Image"}
                </p>
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setMenuForm({ ...menuForm, image: file, preview: URL.createObjectURL(file) });
                    }
                  }}
                />
              </label>
            </div>

            {/* IMAGE PREVIEW */}
            {menuForm.preview && (
              <img
                src={menuForm.preview}
                alt="Preview"
                className="w-full h-64 object-cover rounded-3xl mt-5"
              />
            )}

            {/* CHECKBOXES */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={menuForm.is_veg}
                  onChange={(e) => setMenuForm({ ...menuForm, is_veg: e.target.checked })}
                />
                Veg Item
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={menuForm.is_trending}
                  onChange={(e) => setMenuForm({ ...menuForm, is_trending: e.target.checked })}
                />
                Trending
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={menuForm.is_recommended}
                  onChange={(e) => setMenuForm({ ...menuForm, is_recommended: e.target.checked })}
                />
                Recommended
              </label>
              <label className="flex items-center gap-2 col-span-full md:col-span-1">
                <input
                  type="checkbox"
                  checked={menuForm.is_available}
                  onChange={(e) => setMenuForm({ ...menuForm, is_available: e.target.checked })}
                />
                Available (In Stock)
              </label>
            </div>

            {/* SUBMIT — switches label based on mode */}
            <button
              onClick={editingDish ? updateDish : createDish}
              className="w-full mt-8 bg-red-500 hover:bg-red-600 text-white py-4 rounded-2xl text-lg font-semibold transition"
            >
              {editingDish ? "Update Dish" : "Create Dish"}
            </button>

          </div>
        </div>
      )}

    </div>
  );
};

export default ManageMenu;