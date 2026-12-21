// 📁 frontend/src/api/historyApi.js

// ============================================================
//  TARİXÇƏ API-Sİ (backend: routers/historyRouter.js)
// ------------------------------------------------------------
//  getRecent     → GET    /api/history/recent
//  getPopular    → GET    /api/history/popular
//  deleteSearch  → DELETE /api/history/:id
//  clearHistory  → DELETE /api/history
// ============================================================

import axiosInstance from "./axiosInstance";

// Son axtarılan şəhərlər (backend limit-i 1–50 arası qəbul edir)
export function getRecent(limit = 8) {
  return axiosInstance.get("/history/recent", { params: { limit } });
}

// Ən çox axtarılan şəhərlər
export function getPopular(limit = 8) {
  return axiosInstance.get("/history/popular", { params: { limit } });
}

// Bir qeydi silir. id — MongoDB-nin _id-si
export function deleteSearch(id) {
  return axiosInstance.delete(`/history/${id}`);
}

// Bütün tarixçəni silir
export function clearHistory() {
  return axiosInstance.delete("/history");
}
