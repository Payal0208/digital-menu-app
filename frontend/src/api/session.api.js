import API from "./axios";

export const createSession = (qr_token) => {
  return API.post("/session/create", { qr_token });
};