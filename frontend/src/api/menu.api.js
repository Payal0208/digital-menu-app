import API from "./axios";

// 🟢 GET MENU (public)
export const getMenu = () => API.get("/menu");

// 🟢 CREATE MENU ITEM (protected)
export const createMenuItem = (data) => {
  return API.post("/menu", data);
};

// 🟢 UPDATE MENU ITEM
export const updateMenuItem = (id, data) => {
  return API.put(`/menu/${id}`, data);
};

// 🟢 DELETE MENU ITEM
export const deleteMenuItem = (id) => {
  return API.delete(`/menu/${id}`);
};