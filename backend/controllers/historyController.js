// 📁 backend/controllers/historyController.js

// ============================================================
//  TARİXÇƏ CONTROLLER-İ
// ------------------------------------------------------------
//    getRecentSearches → GET    /api/history/recent    (son axtarılanlar)
//    getPopularCities  → GET    /api/history/popular   (ən çox axtarılanlar)
//    deleteSearch      → DELETE /api/history/:id       (birini silir)
//    clearHistory      → DELETE /api/history           (hamısını silir)
//
//  Tarixçəyə yazma isə weatherController.js-dədir (saveToHistory).
// ============================================================

const SearchHistory = require("../models/SearchHistory");
const ApiError = require("../utils/ApiError");

// Cavabda göstəriləcək sahələr (boşluqla ayrılır). _id avtomatik daxildir.
// cityKey, createdAt, updatedAt kimi daxili sahələr frontend-ə göndərilmir.
const PUBLIC_FIELDS =
  "name originalName country state lat lon searchCount lastSearchedAt";

/** GET /api/history/recent?limit=10 — son axtarılan şəhərlər */
async function getRecentSearches(req, res) {
  // Mongoose sorğusu zəncir şəklində yazılır:
  const items = await SearchHistory.find() //   bütün sənədlər
    .select(PUBLIC_FIELDS) //                       yalnız bu sahələr
    .sort({ lastSearchedAt: -1 }) //                ən sonuncu əvvəldə
    .limit(req.validated.limit) //                  neçə ədəd (validators.js yoxlayıb)
    .lean(); //                                     sadə JS obyekti kimi (daha sürətli)

  res.json({ success: true, data: items, meta: { count: items.length } });
}

/** GET /api/history/popular?limit=10 — ən çox axtarılan şəhərlər */
async function getPopularCities(req, res) {
  const items = await SearchHistory.find()
    .select(PUBLIC_FIELDS)
    // Əvvəl axtarış sayına görə (çoxdan aza), sayı bərabər olanda son axtarış vaxtına görə
    .sort({ searchCount: -1, lastSearchedAt: -1 })
    .limit(req.validated.limit)
    .lean();

  res.json({ success: true, data: items, meta: { count: items.length } });
}

/** DELETE /api/history/:id — bir axtarışı silir */
// :id-nin formatını validateObjectId (validators.js) artıq yoxlayıb.
async function deleteSearch(req, res) {
  // findByIdAndDelete — ID ilə tapıb silir və silinən sənədi qaytarır
  const deleted = await SearchHistory.findByIdAndDelete(req.params.id)
    .select(PUBLIC_FIELDS)
    .lean();
  // null qayıdıbsa — belə ID-li sənəd yox idi → 404
  if (!deleted) throw ApiError.notFound("Bu ID ilə axtarış tapılmadı");

  res.json({ success: true, data: deleted });
}

/** DELETE /api/history — bütün tarixçəni təmizləyir */
async function clearHistory(req, res) {
  // deleteMany({}) — boş şərt hamısına uyğun gəlir, yəni bütün sənədləri silir.
  // deletedCount — neçə sənəd silindi
  const { deletedCount } = await SearchHistory.deleteMany({});
  res.json({ success: true, data: { deletedCount } });
}

module.exports = {
  getRecentSearches,
  getPopularCities,
  deleteSearch,
  clearHistory,
};
