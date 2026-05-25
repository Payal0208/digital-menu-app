import API from "./axios";

export const placeOrder = (session_token) => {
  return API.post("/orders", { session_token });
};

export const getOrders = () => {
  return API.get("/orders");
};