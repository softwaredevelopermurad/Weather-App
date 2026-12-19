// 📁 backend/routers/historyRouter.js

// ============================================================
//  TARİXÇƏ ROUTE-LARI
// ------------------------------------------------------------
//  routers/index.js bu router-i "/history" yoluna qoşur → hamısı /api/history ilə başlayır.
// ============================================================

const { Router } = require("express");
const {
  validateListQuery,
  validateObjectId,
} = require("../middleware/validators");
const {
  getRecentSearches,
  getPopularCities,
  deleteSearch,
  clearHistory,
} = require("../controllers/historyController");

const router = Router();

// GET /api/history/recent?limit=10 — son axtarılan şəhərlər
router.get("/recent", validateListQuery, getRecentSearches);
// GET /api/history/popular?limit=10 — ən çox axtarılan şəhərlər
router.get("/popular", validateListQuery, getPopularCities);
// DELETE /api/history/65a1b2... — bir qeydi silir.
// :id — URL-in dəyişən hissəsidir, controller-də req.params.id kimi oxunur.
router.delete("/:id", validateObjectId, deleteSearch);
// DELETE /api/history — bütün tarixçəni silir
router.delete("/", clearHistory);

module.exports = router;
