// 📁 backend/routers/weatherRouter.js

// ============================================================
//  HAVA ROUTE-LARI
// ------------------------------------------------------------
//  routers/index.js bu router-i "/weather" yoluna qoşur, app.js isə hamısını "/api"-yə.
//  Ona görə burada '/' yazılan yol əslində /api/weather olur.
//
//  Hər route-da sıra: [yoxlayıcı middleware] → [controller]
//  Yoxlayıcı səhv tapsa, controller ümumiyyətlə işləmir.
//
//  Bu fayldakı route-lar:
//    GET /api/weather           → validateWeatherQuery → getWeather         (hamısı birlikdə)
//    GET /api/weather/search    → validateSearchQuery  → searchCities       (autocomplete)
//    GET /api/weather/current   → validateWeatherQuery → getCurrentWeather  (yalnız hazırkı)
//    GET /api/weather/forecast  → validateWeatherQuery → getForecast        (yalnız proqnoz)
//
//  Hamısı GET-dir: yalnız məlumat oxuyur, heç nəyi dəyişmir.
//  (Tarixçəyə yazma controller-in daxilində arxa planda gedir.)
//  Parametrlər URL-də ötürülür (?city=..., ?lat=...&lon=...), body işlədilmir.
// ============================================================

// Router — Express-in kiçik "alt tətbiqi", route-ları qruplaşdırmaq üçün
const { Router } = require("express");
// Parametr yoxlayıcıları (middleware/validators.js)
//   validateWeatherQuery → ?city= və ya ?lat=&lon=, üstəlik &units= &lang=
//   validateSearchQuery  → ?q= &limit= &lang=
const {
  validateWeatherQuery,
  validateSearchQuery,
} = require("../middleware/validators");
// Controller-lər (controllers/weatherController.js)
const {
  getWeather,
  getCurrentWeather,
  getForecast,
  searchCities,
} = require("../controllers/weatherController");

const router = Router();

// Diqqət: '/search', '/current', '/forecast' konkret yollardır və '/' ilə qarışmır.
// Express yolları yuxarıdan aşağı yoxlayır və ilk uyğun gələni işlədir.
// Burada sıra problem yaratmır, çünki hər yol dəqiq adla yazılıb.
// Gələcəkdə "/:city" kimi DƏYİŞƏN yol əlavə etsəniz, onu ən aşağıya qoyun,
// yoxsa "/search" sorğusunu da tutar (city = "search" sayar).
//
// Nümunə sorğular (frontend-dən):
//   fetch("http://localhost:5000/api/weather?city=Baku&lang=az")
//   fetch("http://localhost:5000/api/weather?lat=40.4&lon=49.9&units=imperial")
//   fetch("http://localhost:5000/api/weather/search?q=Bak&limit=5")
router.get("/", validateWeatherQuery, getWeather); //          /api/weather?city=Baku
router.get("/search", validateSearchQuery, searchCities); //   /api/weather/search?q=Bak
router.get("/current", validateWeatherQuery, getCurrentWeather); // /api/weather/current?city=Baku
router.get("/forecast", validateWeatherQuery, getForecast); //  /api/weather/forecast?city=Baku

// routers/index.js-də: const weatherRouter = require("./weatherRouter");
module.exports = router;
