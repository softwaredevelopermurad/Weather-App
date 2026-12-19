// 📁 backend/controllers/historyController.js

const SearchHistory = require('../models/SearchHistory');
const ApiError = require('../utils/ApiError');

const PUBLIC_FIELDS = 'name originalName country state lat lon searchCount lastSearchedAt';

/** GET /api/history/recent?limit=10 — son axtarılan şəhərlər */
async function getRecentSearches(req, res) {
  const items = await SearchHistory.find()
    .select(PUBLIC_FIELDS)
    .sort({ lastSearchedAt: -1 })
    .limit(req.validated.limit)
    .lean();

  res.json({ success: true, data: items, meta: { count: items.length } });
}

/** GET /api/history/popular?limit=10 — ən çox axtarılan şəhərlər */
async function getPopularCities(req, res) {
  const items = await SearchHistory.find()
    .select(PUBLIC_FIELDS)
    .sort({ searchCount: -1, lastSearchedAt: -1 })
    .limit(req.validated.limit)
    .lean();

  res.json({ success: true, data: items, meta: { count: items.length } });
}

/** DELETE /api/history/:id — bir axtarışı silir */
async function deleteSearch(req, res) {
  const deleted = await SearchHistory.findByIdAndDelete(req.params.id).select(PUBLIC_FIELDS).lean();
  if (!deleted) throw ApiError.notFound('Bu ID ilə axtarış tapılmadı');

  res.json({ success: true, data: deleted });
}

/** DELETE /api/history — bütün tarixçəni təmizləyir */
async function clearHistory(req, res) {
  const { deletedCount } = await SearchHistory.deleteMany({});
  res.json({ success: true, data: { deletedCount } });
}

module.exports = { getRecentSearches, getPopularCities, deleteSearch, clearHistory };