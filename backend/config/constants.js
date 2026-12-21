// 📁 backend/config/constants.js

// ============================================================
//  SABİTLƏR (constants)
// ------------------------------------------------------------
//  Layihə boyu dəyişməyən dəyərlər burada bir yerdə saxlanılır.
//  Belə olanda bir şeyi dəyişmək lazım gəlsə (məsələn, yeni dil əlavə etmək),
//  yalnız bu faylı düzəltmək kifayət edir.
//
//  Bu faylı kim istifadə edir:
//    - config/index.js          → default dil və vahidin düzgün olub-olmadığını yoxlayır
//    - middleware/validators.js → ?units= və ?lang= parametrlərini yoxlayır
//    - utils/formatters.js      → vahid işarələri, gün adları, külək istiqaməti
// ============================================================

// Temperatur vahidləri. OpenWeatherMap "units" parametri üçün yalnız bu 3 dəyəri qəbul edir.
// metric = °C, m/s | imperial = °F, mph | standard = Kelvin, m/s
const SUPPORTED_UNITS = ["metric", "imperial", "standard"];

// İcazə verilən dillər (?lang=az).
// OpenWeatherMap bu dillərdə hava təsvirini qaytarır
// Yeni dil əlavə etsəniz, aşağıdakı DAY_NAMES-ə də həmin dildə gün adlarını yazın.
const SUPPORTED_LANGS = ["az", "en", "ru", "tr"];

// Hər vahid üçün frontend-də göstəriləcək işarələr.
// Cavabda "units" sahəsi kimi qaytarılır ki, frontend "12°C" və ya "5 m/s" yaza bilsin.
const UNIT_LABELS = {
  metric: { temperature: "°C", windSpeed: "m/s" },
  imperial: { temperature: "°F", windSpeed: "mph" },
  standard: { temperature: "K", windSpeed: "m/s" },
};

// Həftənin günləri (0 = Bazar)
// JavaScript-də Date.getUTCDay() 0-dan (Bazar) 6-ya (Şənbə) qədər rəqəm qaytarır,
// ona görə hər massiv Bazar günü ilə başlayır. Məsələn: DAY_NAMES.az[1] → "Bazar ertəsi".
const DAY_NAMES = {
  az: [
    "Bazar",
    "Bazar ertəsi",
    "Çərşənbə axşamı",
    "Çərşənbə",
    "Cümə axşamı",
    "Cümə",
    "Şənbə",
  ],
  en: [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ],
  ru: [
    "Воскресенье",
    "Понедельник",
    "Вторник",
    "Среда",
    "Четверг",
    "Пятница",
    "Суббота",
  ],
  tr: [
    "Pazar",
    "Pazartesi",
    "Salı",
    "Çarşamba",
    "Perşembe",
    "Cuma",
    "Cumartesi",
  ],
};

// Külək istiqamətləri: 360° dairə 8 bərabər hissəyə bölünür (hər biri 45°).
// N = şimal, NE = şimal-şərq, E = şərq, SE = cənub-şərq,
// S = cənub, SW = cənub-qərb, W = qərb, NW = şimal-qərb.
// API küləyi dərəcə ilə verir (məs. 340°), formatters.js onu bu hərflərə çevirir.
const WIND_DIRECTIONS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

// Günlük proqnozda neçə gün qaytarılsın (bu gün də daxil olmaqla).
const FORECAST_DAYS = 5;
// Saatlıq proqnoz: 8 x 3 saat = növbəti 24 saat
// (OpenWeatherMap pulsuz planda proqnozu 3 saatlıq addımlarla verir.)
const HOURLY_ITEMS = 8;

// Sabitləri export edirik ki, digər fayllar require('../config/constants') ilə götürə bilsin.
module.exports = {
  SUPPORTED_UNITS,
  SUPPORTED_LANGS,
  UNIT_LABELS,
  DAY_NAMES,
  WIND_DIRECTIONS,
  FORECAST_DAYS,
  HOURLY_ITEMS,
};
