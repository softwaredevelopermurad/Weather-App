// 📁 backend/controllers/weatherController.js

// ============================================================
//  HAVA CONTROLLER-İ
// ------------------------------------------------------------
//  Controller — route-a gələn sorğunu emal edib cavab qaytaran funksiyadır.
//  Burada 4 controller var:
//    getWeather        → GET /api/weather           (hamısı birlikdə — frontend üçün əsas)
//    getCurrentWeather → GET /api/weather/current   (yalnız hazırkı hava)
//    getForecast       → GET /api/weather/forecast  (yalnız proqnoz)
//    searchCities      → GET /api/weather/search    (şəhər axtarışı / autocomplete)
//
//  Hər sorğunun yolu:
//    validators.js (parametr yoxlanır) → bu controller → cache.js → weatherApi.js → formatters.js → cavab
// ============================================================

const config = require("../config");
const weatherApi = require("../utils/weatherApi");
const ApiError = require("../utils/ApiError");
const SearchHistory = require("../models/SearchHistory");
const { getOrSet, weatherKey, geoKey } = require("../utils/cache");
const {
  formatGeoLocation,
  formatCurrent,
  formatForecast,
} = require("../utils/formatters");

/*
 * Qeyd: Express 5 async funksiyalardakı xətaları özü tutub errorHandler-ə ötürür,
 * ona görə try/catch və ya asyncHandler lazım deyil.
 */

// ---------- Köməkçi funksiyalar ----------

// Şəhər adına görə axtarış edir (əvvəl cache-ə baxır, yoxdursa Geocoding API-yə gedir).
// Nəticə: { results: [...şəhərlər], fromCache: true/false }
async function findCities(city, limit) {
  const { data, fromCache } = await getOrSet(
    geoKey(city, limit),
    config.cache.geoTtlSeconds,
    () => weatherApi.geocodeCity(city, limit),
  );
  // Ehtiyat üçün: data massiv deyilsə, boş massiv qaytarırıq
  return { results: Array.isArray(data) ? data : [], fromCache };
}

/** Şəhər adı verilibsə koordinatları tapır, koordinat verilibsə olduğu kimi qaytarır */
// Nəticə: { lat, lon, geo } — geo şəhər məlumatıdır (koordinatla gəlibsə null olur)
async function resolveLocation({ city, lat, lon, lang }) {
  // Koordinatla gəlibsə — geocoding lazım deyil
  if (!city) return { lat, lon, geo: null };

  // Şəhər adı ilə gəlibsə — ən uyğun 1 nəticəni axtarırıq
  const { results } = await findCities(city, 1);
  if (!results.length) {
    // Tapılmadı → 404. throw edəndə Express 5 xətanı özü errorHandler-ə ötürür.
    throw ApiError.notFound(`"${city}" adlı şəhər tapılmadı`, "CITY_NOT_FOUND");
  }

  const geo = formatGeoLocation(results[0], lang);
  return { lat: geo.lat, lon: geo.lon, geo };
}

/** Geocoding-dən gələn ad (yerli dildə, məs. "Bakı") varsa onu üstün tuturuq */
// apiLocation — hava API-sinin cavabındakı məkan (timezoneOffset ancaq orada var)
// geo         — geocoding-dən gələn məkan (daha dəqiq ad, ştat)
// İkisini birləşdirib bir məkan obyekti düzəldirik.
function buildLocation(apiLocation, geo) {
  // geo null-dırsa, boş obyekt götürürük ki, src.name yazanda xəta olmasın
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

// Hazırkı havanı gətirir (cache ilə). Nəticə: { data: API cavabı, fromCache }
function fetchCurrent({ lat, lon, units, lang }) {
  return getOrSet(
    weatherKey("current", { lat, lon }, units, lang),
    config.cache.weatherTtlSeconds,
    () => weatherApi.getCurrentWeather({ lat, lon, units, lang }),
  );
}

// Proqnozu gətirir (cache ilə). Nəticə: { data: API cavabı, fromCache }
function fetchForecast({ lat, lon, units, lang }) {
  return getOrSet(
    weatherKey("forecast", { lat, lon }, units, lang),
    config.cache.weatherTtlSeconds,
    () => weatherApi.getForecast({ lat, lon, units, lang }),
  );
}

/** Tarixçəyə yazmaq cavabı gecikdirməsin deyə gözləmirik; xəta olsa sadəcə log edirik */
// Burada "await" yoxdur — yazma arxa planda gedir, istifadəçi cavabı gözləmədən alır.
function saveToHistory(location) {
  // Adı olmayan yer (məs. okean ortasındakı koordinat) tarixçəyə yazılmır
  if (!location?.name) return;
  SearchHistory.recordSearch(location).catch((err) =>
    console.warn(`⚠️  Tarixçəyə yazılmadı: ${err.message}`),
  );
}

// ---------- Controller-lər ----------

/**
 * GET /api/weather?city=Baku
 * Hamısı bir yerdə: məkan + hazırkı hava + 5 günlük + saatlıq proqnoz.
 * Frontend üçün əsas endpoint budur.
 */
async function getWeather(req, res) {
  // req.validated — validators.js-in yoxlayıb hazırladığı parametrlər
  const { units, lang } = req.validated;
  // 1) Şəhər adı → koordinat
  const { lat, lon, geo } = await resolveLocation(req.validated);

  // 2) Hazırkı hava və proqnozu PARALEL gətiririk (Promise.all).
  //    Ardıcıl etsəydik iki dəfə gözləyərdik, belə isə hər ikisi eyni vaxtda gedir.
  const [currentRes, forecastRes] = await Promise.all([
    fetchCurrent({ lat, lon, units, lang }),
    fetchForecast({ lat, lon, units, lang }),
  ]);

  // 3) Xam cavabları səliqəli formata salırıq
  const current = formatCurrent(currentRes.data, { units, lang });
  const forecast = formatForecast(forecastRes.data, { units, lang });
  const location = buildLocation(current.location, geo);

  // 4) Tarixçəyə yazırıq (arxa planda)
  saveToHistory(location);

  // 5) Cavab
  res.json({
    success: true,
    data: {
      location,
      current: current.current,
      daily: forecast.daily,
      hourly: forecast.hourly,
      units: current.units,
    },
    // cached: true — yalnız hər iki məlumat cache-dən gəlibsə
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
// Qeyd: bu endpoint tarixçəyə yazmır (frontend /current və /forecast-ı birlikdə
// çağırsa, eyni axtarış iki dəfə sayılmasın deyə).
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
// İstifadəçi axtarış qutusuna yazdıqca frontend bu endpoint-i çağırıb siyahı göstərə bilər.
async function searchCities(req, res) {
  const { q, limit, lang } = req.validated;
  const { results, fromCache } = await findCities(q, limit);

  res.json({
    success: true,
    // Hər nəticəni səliqəli formata salırıq
    data: results.map((item) => formatGeoLocation(item, lang)),
    meta: { count: results.length, cached: fromCache },
  });
}

// Router-lər (routers/weatherRouter.js) bu funksiyaları götürür
module.exports = { getWeather, getCurrentWeather, getForecast, searchCities };
