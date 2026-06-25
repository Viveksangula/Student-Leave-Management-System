import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5050/api", // Make sure this matches your backend port!
});

// Automatically inject the token into EVERY request, guaranteeing it never gets dropped
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers["x-auth-token"] = token;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default API;