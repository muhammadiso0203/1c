import axios from "axios";
import { clearAuth, getToken, LOGIN_PATH } from "@/lib/auth";

/**
 * baseURL har ikki muhitda ham bir xil ("/api-1c"):
 *  - dev  → vite.config.ts dagi proxy 1C serverga uzatadi
 *  - prod → server.js (static + proxy) shu yo'lni uzatadi
 * Shu sababli brauzerga 1C ning IP/porti ham, CORS ham, mixed-content ham tegmaydi.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api-1c",
});

api.interceptors.request.use((config) => {
  // Credential'lar faqat foydalanuvchi login qilganda paydo bo'ladi.
  // .env dagi VITE_* qiymatlar bundle'ga inline bo'lib ketgani uchun
  // bu yerda hech qanday zaxira login/parol ishlatilmaydi.
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Basic ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const config = error?.config as { skipAuthRedirect?: boolean } | undefined;

    if ((status === 401 || status === 403) && !config?.skipAuthRedirect) {
      clearAuth();
      // Sessiya tugagan — login sahifasiga qaytaramiz (router tashqarisidan)
      if (window.location.pathname !== LOGIN_PATH) {
        window.location.replace(LOGIN_PATH);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
