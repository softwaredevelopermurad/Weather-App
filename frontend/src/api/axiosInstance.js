// 📁 frontend/src/api/axiosInstance.js

// ============================================================
//  AXIOS CLIENT
// ------------------------------------------------------------
//  Backend-ə gedən bütün sorğular bu client-dən keçir.
//  1) baseURL — hər sorğuda "http://localhost:5000/api" yazmamaq üçün.
//  2) Interceptor — cavabı və xətanı EYNİ formata salır ki,
//     komponentlər və slice-lar hər dəfə axios-un qarışıq obyektini açmasın.
//
//  Backend-in cavab formatı:
//    uğurlu → { success: true,  data: {...}, meta: {...} }
//    xəta   → { success: false, error: { code, message, details? } }
// ============================================================

import axios from "axios";

// Vite-də .env dəyişənləri "VITE_" ilə başlamalıdır və import.meta.env ilə oxunur.
// .env faylında yazılmayıbsa, lokal backend ünvanı götürülür.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const axiosInstance = axios.create({
  baseURL: API_URL,
  // Backend Weather API-ni 8 saniyə gözləyir, biz bir az çox gözləyirik
  timeout: 12000,
});

// ---------- Cavab interceptor-u ----------
// Hər cavab komponentə çatmazdan əvvəl buradan keçir.
axiosInstance.interceptors.response.use(
  // Uğurlu cavab: axios-un response obyektindən yalnız backend-in JSON-unu qaytarırıq.
  // Nəticədə: const body = await axiosInstance.get(...)  →  { success, data, meta }
  (response) => response.data,

  // Xəta: hamısını bir formata salırıq → { status, code, message, details }
  (error) => {
    // Sorğu ləğv edilibsə (AbortController) — bunu olduğu kimi ötürürük,
    // çünki bu xəta deyil, biz özümüz dayandırmışıq.
    if (axios.isCancel(error)) return Promise.reject(error);

    // Backend cavab veribsə (400, 404, 429, 502...) — onun error obyektini götürürük
    if (error.response) {
      const apiError = error.response.data?.error || {};
      return Promise.reject({
        status: error.response.status,
        code: apiError.code || "ERROR",
        message: apiError.message || "Naməlum xəta baş verdi",
        details: apiError.details || null,
      });
    }

    // Cavab ümumiyyətlə gəlməyib: backend işləmir, internet yoxdur və ya timeout
    return Promise.reject({
      status: 0,
      code: error.code === "ECONNABORTED" ? "TIMEOUT" : "NETWORK_ERROR",
      message: "Serverə qoşulmaq olmadı",
      details: null,
    });
  },
);

export default axiosInstance;
