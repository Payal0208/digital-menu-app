import API from "./axios";

export const addToCart = (data) => {
  return API.post("/cart/add", data);
};

export const getCart = (session_token) => {
  return API.post("/cart", { session_token });
};

export const clearCart = (session_token) => {
  return API.post("/cart/clear", { session_token });
};