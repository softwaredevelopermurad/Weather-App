// 📁 backend/controllers/weatherController.js

const config = require('../config');
const weatherApi = require('../utils/weatherApi');
const ApiError = require('../utils/ApiError');
const SearchHistory = require('../models/SearchHistory');
const { getOrSet, weatherKey, geoKey } = require('../utils/cache');
const { formatGeoLocation, formatCurrent, formatForecast } = require('../utils/formatters');

/*
 * Qeyd: Express 5 async funksiyalardakı xətaları özü tutub errorHandler-ə ötürür,
 * ona görə try/catch və ya asyncHandler lazım deyil.
 */

// ---------- Köməkçi funksiyalar ----------

async function findCities(city, limit) {
  const { data, fromCache } = await getOrSet(geoKey(city, limit), config.cache.geoTtlSeconds, () =>
    weatherApi.geocodeCity(city, limit)
  );
  return { results: Array.isArray(data) ? data : [], fromCache };
}

/** Şəhər adı verilibsə koordinatları tapır, koordinat verilibsə olduğu kimi qaytarır */
async function resolveLocation({ city, lat, lon, lang }) {
  if (!city) return { lat, lon, geo: null };

  const { results } = await findCities(city, 1);
  if (!results.length) {
    throw ApiError.notFound(`"${city}" adlı şəhər tapılmadı`, 'CITY_NOT_FOUND');
  }

  const geo = formatGeoLocation(results[0], lang);
  return { lat: geo.lat, lon: geo.lon, geo };
}

/** Geocoding-dən gələn ad (yerli dildə, məs. "Bakı") varsa onu üstün tuturuq */
function buildLocation(apiLocation, geo) {
  const src = geo || {};
  return {
    name: src.name || apiLocation.name,
    originalName: src.originalName || apiLocation.name,
    country: src.country || apiLocation.country,
    state: src.state ?? null,
    lat: src.lat ?? apiLocation.lat,
    lon: src.lon ?? apiLocation.lon,
    timezoneOffset: apiLocation.timezoneOffset,
  };
}

function fetchCurrent({ lat, lon, units, lang }) {
  return getOrSet(weatherKey('current', { lat, lon }, units, lang), config.cache.weatherTtlSeconds, () =>
    weatherApi.getCurrentWeather({ lat, lon, units, lang })
  );
}

function fetchForecast({ lat, lon, units, lang }) {
  return getOrSet(weatherKey('forecast', { lat, lon }, units, lang), config.cache.weatherTtlSeconds, () =>
    weatherApi.getForecast({ lat, lon, units, lang })
  );
}

/** Tarixçəyə yazmaq cavabı gecikdirməsin deyə gözləmirik; xəta olsa sadəcə log edirik */
function saveToHistory(location) {
  if (!location?.name) return;
  SearchHistory.recordSearch(location).catch((err) =>
    console.warn(`⚠️  Tarixçəyə yazılmadı: ${err.message}`)
  );
}

// ---------- Controller-lər ----------

/**
 * GET /api/weather?city=Baku
 * Hamısı bir yerdə: məkan + hazırkı hava + 5 günlük + saatlıq proqnoz.
 * Frontend üçün əsas endpoint budur.
 */
async function getWeather(req, res) {
  const { units, lang } = req.validated;
  const { lat, lon, geo } = await resolveLocation(req.validated);

  const [currentRes, forecastRes] = await Promise.all([
    fetchCurrent({ lat, lon, units, lang }),
    fetchForecast({ lat, lon, units, lang }),
  ]);

  const current = formatCurrent(currentRes.data, { units, lang });
  const forecast = formatForecast(forecastRes.data, { units, lang });
  const location = buildLocation(current.location, geo);

  saveToHistory(location);

  res.json({
    success: true,
    data: {
      location,
      current: current.current,
      daily: forecast.daily,
      hourly: forecast.hourly,
      units: current.units,
    },
    meta: { cached: currentRes.fromCache && forecastRes.fromCache },
  });
}

/** GET /api/weather/current?city=Baku — yalnız hazırkı hava */
async function getCurrentWeather(req, res) {
  const { units, lang } = req.validated;
  const { lat, lon, geo } = await resolveLocation(req.validated);

  const { data, fromCache } = await fetchCurrent({ lat, lon, units, lang });
  const current = formatCurrent(data, { units, lang });
  const location = buildLocation(current.location, geo);

  saveToHistory(location);

  res.json({
    success: true,
    data: { location, current: current.current, units: current.units },
    meta: { cached: fromCache },
  });
}

/** GET /api/weather/forecast?city=Baku — 5 günlük + saatlıq proqnoz */
async function getForecast(req, res) {
  const { units, lang } = req.validated;
  const { lat, lon, geo } = await resolveLocation(req.validated);

  const { data, fromCache } = await fetchForecast({ lat, lon, units, lang });
  const forecast = formatForecast(data, { units, lang });

  res.json({
    success: true,
    data: {
      location: buildLocation(forecast.location, geo),
      daily: forecast.daily,
      hourly: forecast.hourly,
      units: forecast.units,
    },
    meta: { cached: fromCache },
  });
}

/** GET /api/weather/search?q=Bak — şəhər axtarışı (autocomplete üçün) */
async function searchCities(req, res) {
  const { q, limit, lang } = req.validated;
  const { results, fromCache } = await findCities(q, limit);

  res.json({
    success: true,
    data: results.map((item) => formatGeoLocation(item, lang)),
    meta: { count: results.length, cached: fromCache },
  });
}

module.exports = { getWeather, getCurrentWeather, getForecast, searchCities };