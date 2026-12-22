// 📁 backend/routers/historyRouter.js

// ============================================================
//  TARİXÇƏ ROUTE-LARI
// ------------------------------------------------------------
//  routers/index.js bu router-i "/history" yoluna qoşur → hamısı /api/history ilə başlayır.
//
//  Router faylının işi: "hansı ünvana hansı funksiyalar cavab verir" siyahısı.
//  Burada məntiq yoxdur — yoxlama validators.js-də, iş isə controller-dədir.
//
//  Yolların yığılması:
//    app.js            app.use("/api", ...)            → /api
//    routers/index.js  router.use("/history", ...)     → /api/history
//    bu fayl           router.get("/recent", ...)      → /api/history/recent
//
//  Bu fayldakı route-lar:
//    GET    /api/history/recent    → validateListQuery → getRecentSearches
//    GET    /api/history/popular   → validateListQuery → getPopularCities
//    DELETE /api/history/:id       → validateObjectId  → deleteSearch
//    DELETE /api/history           →                     clearHistory
//
//  ⚠ Heç bir route login tələb etmir. Silmə route-larını qorumaq istəsəniz,
//    auth middleware-i controller-dən əvvəl əlavə edilir, məs.:
//      router.delete("/", requireAuth, clearHistory);
// ============================================================

// Router — Express-in kiçik "alt tətbiqi"; route-ları ayrıca faylda qruplaşdırmaq üçün.
// { Router } — express paketindən yalnız Router-i götürürük.
const { Router } = require("express");
// Parametr yoxlayıcıları (middleware/validators.js)
//   validateListQuery → ?limit= yoxlayır (1–50, default 10) → req.validated.limit
//   validateObjectId  → :id düzgün MongoDB ID-sidirmi?
const {
  validateListQuery,
  validateObjectId,
} = require("../middleware/validators");
// Controller-lər (controllers/historyController.js) — işi görən funksiyalar
const {
  getRecentSearches,
  getPopularCities,
  deleteSearch,
  clearHistory,
} = require("../controllers/historyController");

// Yeni, boş router yaradırıq və route-ları ona əlavə edirik.
const router = Router();

// router.get(yol, middleware1, middleware2, ...) — funksiyalar soldan sağa işləyir.
// Hər biri next() çağıranda növbətisinə keçilir; validator səhv tapsa,
// next(xəta) ilə birbaşa errorHandler-ə gedilir və controller işləmir.

// GET /api/history/recent?limit=10 — son axtarılan şəhərlər
router.get("/recent", validateListQuery, getRecentSearches);
// GET /api/history/popular?limit=10 — ən çox axtarılan şəhərlər
router.get("/popular", validateListQuery, getPopularCities);
// DELETE /api/history/65a1b2... — bir qeydi silir.
// :id — URL-in dəyişən hissəsidir, controller-də req.params.id kimi oxunur.
// Məs. DELETE /api/history/65a1b2c3d4e5f6a7b8c9d0e1 → req.params.id = "65a1b2c3d4e5f6a7b8c9d0e1"
// Yanlış ID (məs. /api/history/abc) → validateObjectId 400 qaytarır (yoxlanılıb).
router.delete("/:id", validateObjectId, deleteSearch);
// DELETE /api/history — bütün tarixçəni silir
// Yoxlayıcı yoxdur: parametr qəbul etmir, yoxlanacaq bir şey yoxdur.
// "/" və "/:id" qarışmır: "/:id" yalnız sonda əlavə hissə olanda uyğun gəlir.
router.delete("/", clearHistory);

// routers/index.js-də: const historyRouter = require("./historyRouter");
module.exports = router;
