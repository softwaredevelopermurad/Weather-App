// 📁 frontend/src/api/weatherApi.js

// ============================================================
//  HAVA API-Sİ (backend: routers/weatherRouter.js)
// ------------------------------------------------------------
//  getWeather   → GET /api/weather          (məkan + hazırkı + 5 gün + saatlıq)
//  searchCities → GET /api/weather/search   (autocomplete)
//
//  Hər funksiya backend-in gövdəsini qaytarır: { success, data, meta }
// ============================================================

import axiosInstance from "./axiosInstance";

/**
 * Hava məlumatı.
 * query — ya { city: "Baku" }, ya da { lat: 40.4, lon: 49.9 }
 */
export function getWeather({ city, lat, lon, units, lang }) {
  // Şəhər adı varsa onu, yoxdursa koordinatları göndəririk.
  // axios "params" obyektini URL-ə özü çevirir: /weather?city=Baku&units=metric&lang=az
  const params = city ? { city, units, lang } : { lat, lon, units, lang };
  return axiosInstance.get("/weather", { params });
}

/**
 * Şəhər axtarışı (autocomplete).
 * signal — AbortController-in siqnalı: istifadəçi yeni hərf yazanda
 *          köhnə sorğunu ləğv etmək üçün (useCitySearch.js istifadə edir).
 */
export function searchCities({ q, limit = 5, lang }, signal) {
  return axiosInstance.get("/weather/search", {
    params: { q, limit, lang },
    signal,
  });
}
