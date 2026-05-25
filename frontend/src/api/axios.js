import axios from "axios";

const API = axios.create({

  baseURL: "http://localhost:5000/api",

});

// ======================================================
// REQUEST INTERCEPTOR
// ======================================================

API.interceptors.request.use(

  (config) => {

    // ALWAYS GET LATEST TOKEN
    const token =
      localStorage.getItem("token");

    console.log(
      "TOKEN FROM STORAGE:",
      token
    );

    // ADD AUTH HEADER
    if (token) {

      config.headers.Authorization =
        `Bearer ${token}`;

    }

    return config;

  },

  (error) => {

    return Promise.reject(error);

  }

);

// ======================================================
// RESPONSE INTERCEPTOR
// ======================================================

API.interceptors.response.use(

  (response) => response,

  (error) => {

    // AUTO LOGOUT ON TOKEN FAILURE
    if (
      error.response &&
      error.response.status === 401
    ) {

      localStorage.clear();

      sessionStorage.clear();

      window.location.href = "/";

    }

    return Promise.reject(error);

  }

);

export default API;