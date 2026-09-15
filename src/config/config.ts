import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api-1c",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Basic ${token}`;
  } else {
    const username = import.meta.env.VITE_API_USERNAME ?? "";
    const password = import.meta.env.VITE_API_PASSWORD ?? "";
    if (username || password) {
      const defaultToken = btoa(unescape(encodeURIComponent(`${username}:${password}`)));
      config.headers.Authorization = `Basic ${defaultToken}`;
    }
  }
  return config;
});

export default api;

