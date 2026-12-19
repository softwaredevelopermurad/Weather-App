// 📁 backend/routers/weatherRouter.js

const { Router } = require('express');
const { validateWeatherQuery, validateSearchQuery } = require('../middleware/validators');
const {
  getWeather,
  getCurrentWeather,
  getForecast,
  searchCities,
} = require('../controllers/weatherController');

const router = Router();

router.get('/', validateWeatherQuery, getWeather); //          /api/weather?city=Baku
router.get('/search', validateSearchQuery, searchCities); //   /api/weather/search?q=Bak
router.get('/current', validateWeatherQuery, getCurrentWeather); // /api/weather/current?city=Baku
router.get('/forecast', validateWeatherQuery, getForecast); //  /api/weather/forecast?city=Baku

module.exports = router;