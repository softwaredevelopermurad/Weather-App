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
//
//  Addım-addım (məs. GET /api/weather?city=Baku&lang=az):
//    1) validateWeatherQuery parametrləri yoxlayır və req.validated-ə yazır:
//         { city: "Baku", units: "metric", lang: "az" }
//    2) resolveLocation şəhər adını koordinata çevirir (Geocoding API, cache ilə)
//    3) fetchCurrent + fetchForecast eyni vaxtda hava məlumatını gətirir (cache ilə)
//    4) formatters.js xam API cavabını frontend üçün səliqəli formata salır
//    5) saveToHistory axtarışı tarixçəyə yazır (cavabı gözlətmədən)
//    6) res.json(...) cavabı göndərir
//
//  Route-lara təxminən belə qoşulur (routers/weatherRouter.js):
//    router.get("/",         validateWeatherQuery, getWeather);
//    router.get("/current",  validateWeatherQuery, getCurrentWeather);
//    router.get("/forecast", validateWeatherQuery, getForecast);
//    router.get("/search",   validateSearchQuery,  searchCities);
// ============================================================

// config — cache müddətləri (config.cache.geoTtlSeconds, config.cache.weatherTtlSeconds)
const config = require("../config");
// weatherApi — OpenWeatherMap-ə HTTP sorğuları göndərən funksiyalar:
//   geocodeCity, getCurrentWeather, getForecast
const weatherApi = require("../utils/weatherApi");
// ApiError — öz xəta sinfimiz; errorHandler.js onu tanıyıb düzgün cavab qaytarır
const ApiError = require("../utils/ApiError");
// SearchHistory — tarixçə modeli; burada yalnız recordSearch metodu işlədilir
const SearchHistory = require("../models/SearchHistory");
// cache.js-dən:
//   getOrSet  — cache-də varsa oradan, yoxdursa funksiyanı çağırıb nəticəni saxlayır
//   weatherKey, geoKey — cache açarını (unikal ad) düzəldən köməkçi funksiyalar
const { getOrSet, weatherKey, geoKey } = require("../utils/cache");
// formatters.js-dən: xam API cavablarını səliqəli formata salan funksiyalar
const {
  formatGeoLocation,
  formatCurrent,
  formatForecast,
} = require("../utils/formatters");

/*
 * Qeyd: Express 5 async funksiyalardakı xətaları özü tutub errorHandler-ə ötürür,
 * ona görə try/catch və ya asyncHandler lazım deyil.
 *
 * Express 4-də belə deyildi: async funksiyada xəta olsa, sorğu cavabsız qalırdı,
 * ona görə hər controller-i try/catch ilə və ya asyncHandler(...) ilə bükmək lazım idi.
 * Burada isə "throw ApiError.notFound(...)" yazmaq kifayətdir.
 */

// ---------- Köməkçi funksiyalar ----------

// Şəhər adına görə axtarış edir (əvvəl cache-ə baxır, yoxdursa Geocoding API-yə gedir).
// Nəticə: { results: [...şəhərlər], fromCache: true/false }
//
// getOrSet(açar, müddət, funksiya) necə işləyir:
//   - açar cache-də varsa → { data: saxlanmış nəticə, fromCache: true }
//   - yoxdursa → funksiyanı çağırır, nəticəni "müddət" saniyəlik saxlayır,
//     { data: yeni nəticə, fromCache: false } qaytarır
// 3-cü parametr "() => ..." şəklində funksiya kimi verilir ki, API-yə sorğu
// yalnız cache-də məlumat OLMAYANDA getsin. Birbaşa weatherApi.geocodeCity(...)
// yazsaydıq, sorğu hər dəfə gedərdi və cache-in mənası qalmazdı.
// geoTtlSeconds = 7 gün: şəhərin koordinatları dəyişmir.
// Açarda dil yoxdur: Geocoding cavabı bütün dillərdə adları birdən qaytarır
// (local_names), lazım olan dili sonra formatGeoLocation seçir.
async function findCities(city, limit) {
  const { data, fromCache } = await getOrSet(
    geoKey(city, limit),
    config.cache.geoTtlSeconds,
    () => weatherApi.geocodeCity(city, limit),
  );
  // Ehtiyat üçün: data massiv deyilsə, boş massiv qaytarırıq
  // (API gözlənilməz cavab versə, aşağıda results.length və results.map xəta verməsin.)
  return { results: Array.isArray(data) ? data : [], fromCache };
}

/** Şəhər adı verilibsə koordinatları tapır, koordinat verilibsə olduğu kimi qaytarır */
// Nəticə: { lat, lon, geo } — geo şəhər məlumatıdır (koordinatla gəlibsə null olur)
// Parametr { city, lat, lon, lang } — req.validated obyektindən yalnız bu 4 sahəni götürür.
//   ?city=Baku        → { city: "Baku", lat: undefined, lon: undefined, ... }
//   ?lat=40.4&lon=49.9 → { city: undefined, lat: 40.4, lon: 49.9, ... }
async function resolveLocation({ city, lat, lon, lang }) {
  // Koordinatla gəlibsə — geocoding lazım deyil
  if (!city) return { lat, lon, geo: null };

  // Şəhər adı ilə gəlibsə — ən uyğun 1 nəticəni axtarırıq
  // { results } — findCities-in qaytardığı obyektdən yalnız results lazımdır.
  const { results } = await findCities(city, 1);
  if (!results.length) {
    // Tapılmadı → 404. throw edəndə Express 5 xətanı özü errorHandler-ə ötürür.
    // 2-ci parametr "CITY_NOT_FOUND" — xəta kodu; frontend mesajın mətninə yox,
    // bu koda baxıb "Şəhər tapılmadı" ekranını göstərə bilər.
    throw ApiError.notFound(`"${city}" adlı şəhər tapılmadı`, "CITY_NOT_FOUND");
  }

  // results[0] — siyahının birinci (ən uyğun) nəticəsi.
  // formatGeoLocation onu səliqəli obyektə çevirir və adı istənilən dildə seçir.
  const geo = formatGeoLocation(results[0], lang);
  return { lat: geo.lat, lon: geo.lon, geo };
}

/** Geocoding-dən gələn ad (yerli dildə, məs. "Bakı") varsa onu üstün tuturuq */
// apiLocation — hava API-sinin cavabındakı məkan (timezoneOffset ancaq orada var)
// geo         — geocoding-dən gələn məkan (daha dəqiq ad, ştat)
// İkisini birləşdirib bir məkan obyekti düzəldirik.
//
// "||" və "??" fərqi (burada hər ikisi bilərəkdən işlədilib):
//   a || b  → a "yalançı"dırsa (undefined, null, "", 0, NaN, false) b götürülür
//   a ?? b  → yalnız a undefined və ya null olanda b götürülür
// lat/lon üçün "??" vacibdir: ekvatorda lat = 0 olur və "||" 0-ı boş sayıb
// səhvən başqa dəyər götürərdi.
// state: src.state ?? null — ştat yoxdursa undefined yox, null yazırıq, çünki
// JSON-a çevirəndə undefined sahələr ümumiyyətlə itir, null isə "state": null kimi qalır.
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
// Cache açarına vahid və dil də daxildir: eyni şəhər üçün °C və °F cavabları
// fərqlidir, ona görə ayrıca saxlanılmalıdır.
// Funksiya "async" deyil, amma getOrSet Promise qaytarır — çağıran tərəf yenə
// "await fetchCurrent(...)" yaza bilər.
// weatherTtlSeconds = 10 dəqiqə: hava tez-tez dəyişir, uzun saxlamaq olmaz.
function fetchCurrent({ lat, lon, units, lang }) {
  return getOrSet(
    weatherKey("current", { lat, lon }, units, lang),
    config.cache.weatherTtlSeconds,
    () => weatherApi.getCurrentWeather({ lat, lon, units, lang }),
  );
}

// Proqnozu gətirir (cache ilə). Nəticə: { data: API cavabı, fromCache }
// fetchCurrent ilə eynidir, yalnız açarın növü ("forecast") və API funksiyası fərqlidir.
function fetchForecast({ lat, lon, units, lang }) {
  return getOrSet(
    weatherKey("forecast", { lat, lon }, units, lang),
    config.cache.weatherTtlSeconds,
    () => weatherApi.getForecast({ lat, lon, units, lang }),
  );
}

/** Tarixçəyə yazmaq cavabı gecikdirməsin deyə gözləmirik; xəta olsa sadəcə log edirik */
// Burada "await" yoxdur — yazma arxa planda gedir, istifadəçi cavabı gözləmədən alır.
//
// .catch(...) mütləqdir: Promise xəta ilə bitsə və onu heç kim tutmasa,
// Node.js (15+ versiyalar) bunu "unhandled rejection" sayıb bütün serveri
// dayandırır. .catch xətanı tutub yalnız xəbərdarlıq yazır — server işləməyə davam edir.
// Yəni baza müvəqqəti əlçatan olmasa belə, istifadəçi havanı görür, sadəcə
// həmin axtarış tarixçəyə düşmür.
// recordSearch — modeldəki öz metodumuz (models/SearchHistory.js): şəhər
// tarixçədə varsa sayını artırır, yoxdursa yeni qeyd yaradır (adətən belə yazılır).
function saveToHistory(location) {
  // Adı olmayan yer (məs. okean ortasındakı koordinat) tarixçəyə yazılmır
  // location?.name — "optional chaining": location null/undefined olsa xəta
  // vermir, sadəcə undefined qaytarır.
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
 *
 * Koordinatla da işləyir: GET /api/weather?lat=40.4&lon=49.9
 * Əlavə parametrlər: &units=metric|imperial|standard  &lang=az|en|ru|tr
 */
async function getWeather(req, res) {
  // req.validated — validators.js-in yoxlayıb hazırladığı parametrlər
  // { units, lang } — oradan yalnız bu iki sahəni ayrıca dəyişən kimi götürürük.
  const { units, lang } = req.validated;
  // 1) Şəhər adı → koordinat
  // Bütün req.validated ötürülür, resolveLocation özünə lazım olanları götürür.
  // Şəhər tapılmasa, burada xəta atılır və aşağıdakı sətirlər işləmir.
  const { lat, lon, geo } = await resolveLocation(req.validated);

  // 2) Hazırkı hava və proqnozu PARALEL gətiririk (Promise.all).
  //    Ardıcıl etsəydik iki dəfə gözləyərdik, belə isə hər ikisi eyni vaxtda gedir.
  //    Məs. hər sorğu 300 ms çəkirsə: ardıcıl ≈ 600 ms, paralel ≈ 300 ms.
  //    Promise.all nəticələri verilən SIRA ilə massivdə qaytarır:
  //      [fetchCurrent-in nəticəsi, fetchForecast-in nəticəsi]
  //    Biri xəta ilə bitsə, Promise.all da xəta verir → errorHandler.
  const [currentRes, forecastRes] = await Promise.all([
    fetchCurrent({ lat, lon, units, lang }),
    fetchForecast({ lat, lon, units, lang }),
  ]);

  // 3) Xam cavabları səliqəli formata salırıq
  // currentRes.data — OpenWeatherMap-in xam cavabı; formatCurrent onu
  // { location, current, units } kimi obyektə çevirir.
  const current = formatCurrent(currentRes.data, { units, lang });
  const forecast = formatForecast(forecastRes.data, { units, lang });
  // API-dəki məkan + geocoding-dəki məkan → bir məkan obyekti
  const location = buildLocation(current.location, geo);

  // 4) Tarixçəyə yazırıq (arxa planda)
  saveToHistory(location);

  // 5) Cavab
  // Nümunə:
  //   {
  //     "success": true,
  //     "data": {
  //       "location": { "name": "Bakı", "country": "AZ", "lat": 40.37, ... },
  //       "current":  { ...hazırkı hava... },
  //       "daily":    [ ...5 gün... ],
  //       "hourly":   [ ...8 × 3 saat... ],
  //       "units":    { "temperature": "°C", "windSpeed": "m/s" }
  //     },
  //     "meta": { "cached": false }
  //   }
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
    // && — hər ikisi true olanda true. Biri təzə gətirilibsə, false.
    meta: { cached: currentRes.fromCache && forecastRes.fromCache },
  });
}

/** GET /api/weather/current?city=Baku — yalnız hazırkı hava */
// getWeather-in qısa variantı: proqnoz gətirilmir, ona görə Promise.all lazım deyil.
async function getCurrentWeather(req, res) {
  const { units, lang } = req.validated;
  const { lat, lon, geo } = await resolveLocation(req.validated);

  // Bir sorğu olduğu üçün birbaşa await edirik.
  const { data, fromCache } = await fetchCurrent({ lat, lon, units, lang });
  const current = formatCurrent(data, { units, lang });
  const location = buildLocation(current.location, geo);

  // Bu endpoint tarixçəyə YAZIR (getForecast-dan fərqli olaraq).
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
      // Məkan proqnoz cavabından götürülür (burada hazırkı hava cavabı yoxdur).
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
// Parametrləri validateSearchQuery yoxlayır: q (2–100 simvol), limit (1–5, default 5), lang.
// Məsləhət: frontend-də hər hərfdə yox, istifadəçi yazmağı 300–500 ms dayandıranda
// çağırın ("debounce") — həm API limitinə, həm də rate limitə qənaət edir.
// Bu endpoint tarixçəyə yazmır: hələ yalnız axtarışdır, şəhər seçilməyib.
async function searchCities(req, res) {
  const { q, limit, lang } = req.validated;
  const { results, fromCache } = await findCities(q, limit);

  res.json({
    success: true,
    // Hər nəticəni səliqəli formata salırıq
    // .map — massivin hər elementinə funksiyanı tətbiq edib YENİ massiv qaytarır.
    data: results.map((item) => formatGeoLocation(item, lang)),
    meta: { count: results.length, cached: fromCache },
  });
}

// Router-lər (routers/weatherRouter.js) bu funksiyaları götürür
// Köməkçi funksiyalar (findCities, resolveLocation ...) export olunmur — yalnız
// bu faylın daxilində istifadə olunur.
module.exports = { getWeather, getCurrentWeather, getForecast, searchCities };
