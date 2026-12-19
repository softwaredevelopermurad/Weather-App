// 📁 backend/routers/weatherRouter.js

// ============================================================
//  HAVA ROUTE-LARI
// ------------------------------------------------------------
//  routers/index.js bu router-i "/weather" yoluna qoşur, app.js isə hamısını "/api"-yə.
//  Ona görə burada '/' yazılan yol əslində /api/weather olur.
//
//  Hər route-da sıra: [yoxlayıcı middleware] → [controller]
//  Yoxlayıcı səhv tapsa, controller ümumiyyətlə işləmir.
// ============================================================

// Router — Express-in kiçik "alt tətbiqi", route-ları qruplaşdırmaq üçün
const { Router } = require("express");
const {
  validateWeatherQuery,
  validateSearchQuery,
} = require("../middleware/validators");
const {
  getWeather,
  getCurrentWeather,
  getForecast,
  searchCities,
} = require("../controllers/weatherController");

const router = Router();

// Diqqət: '/search', '/current', '/forecast' konkret yollardır və '/' ilə qarışmır.
router.get("/", validateWeatherQuery, getWeather); //          /api/weather?city=Baku
router.get("/search", validateSearchQuery, searchCities); //   /api/weather/search?q=Bak
router.get("/current", validateWeatherQuery, getCurrentWeather); // /api/weather/current?city=Baku
router.get("/forecast", validateWeatherQuery, getForecast); //  /api/weather/forecast?city=Baku

module.exports = router;
