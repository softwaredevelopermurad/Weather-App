// 📁 backend/routers/historyRouter.js

const { Router } = require('express');
const { validateListQuery, validateObjectId } = require('../middleware/validators');
const {
  getRecentSearches,
  getPopularCities,
  deleteSearch,
  clearHistory,
} = require('../controllers/historyController');

const router = Router();

router.get('/recent', validateListQuery, getRecentSearches);
router.get('/popular', validateListQuery, getPopularCities);
router.delete('/:id', validateObjectId, deleteSearch);
router.delete('/', clearHistory);

module.exports = router;