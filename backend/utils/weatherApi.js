// 📁 backend/utils/weatherApi.js

// ============================================================
//  OPENWEATHERMAP CLIENT
// ------------------------------------------------------------
//  Xarici Weather API ilə bütün əlaqə yalnız bu fayldan keçir.
//  3 funksiya var:
//    geocodeCity(city)      → şəhər adını koordinata çevirir ("Baku" → 40.37, 49.83)
//    getCurrentWeather(...) → hazırkı hava
//    getForecast(...)       → 5 günlük, 3 saatlıq proqnoz
//
//  Kim istifadə edir:
//    - controllers/weatherController.js
//    - scripts/checkApiKey.js
//
//  Üstünlüyü: sabah başqa Weather API-yə keçmək istəsəniz, yalnız bu faylı dəyişərsiniz.
// ============================================================

// axios — HTTP sorğuları göndərmək üçün kitabxana (brauzerdəki fetch kimi, amma daha rahat)
const axios = require("axios");
const config = require("../config");
const ApiError = require("./ApiError");

/**
 * OpenWeatherMap API ilə işləyən client.
 * Docs: https://openweathermap.org/current , https://openweathermap.org/forecast5
 */
// axios.create — hər sorğuda təkrar yazmamaq üçün ümumi ayarlarla hazır client düzəldir.
const client = axios.create({
  // Bütün sorğular bu ünvanla başlayır: https://api.openweathermap.org
  baseURL: config.weather.baseUrl,
  // Bu müddətdə cavab gəlməsə, sorğu dayandırılır (default 8 saniyə)
  timeout: config.weather.timeoutMs,
});

/**
 * Axios xətasını başa düşülən ApiError-a çevirir.
 * Diqqət: axios xətasının içində API açarı (appid) var, ona görə onu olduğu kimi ötürmürük.
 */
function toApiError(err) {
  // err.response varsa — API cavab verib, amma xəta status kodu ilə (400, 401, 404...)
  if (err.response) {
    const { status, data } = err.response;

    switch (status) {
      // 400 — API sorğunu qəbul etmədi (yanlış parametr)
      case 400:
        return new ApiError(
          400,
          `Weather API sorğunu qəbul etmədi: ${data?.message || "yanlış parametr"}`,
          "WEATHER_API_BAD_REQUEST",
        );
      // 401 — API açarı səhvdir və ya hələ aktivləşməyib.
      // Frontend-ə 502 qaytarırıq, çünki bu istifadəçinin yox, serverin problemidir.
      case 401:
        return new ApiError(
          502,
          "Weather API açarı yanlışdır və ya hələ aktiv deyil",
          "WEATHER_API_KEY_INVALID",
        );
      // 404 — şəhər tapılmadı
      case 404:
        return ApiError.notFound("Şəhər tapılmadı", "CITY_NOT_FOUND");
      // 429 — API-nin sorğu limiti bitib (pulsuz planda gündəlik limit var)
      case 429:
        return new ApiError(
          503,
          "Weather API limiti aşıldı, bir az sonra yenidən cəhd edin",
          "WEATHER_API_RATE_LIMIT",
        );
      // Digər bütün status kodları (500, 503...) — API tərəfində problem
      default:
        return new ApiError(
          502,
          `Weather API xətası (${status})`,
          "WEATHER_API_ERROR",
        );
    }
  }

  // err.response yoxdursa — API ümumiyyətlə cavab verməyib.
  // ECONNABORTED / ETIMEDOUT — vaxt bitdi (timeout)
  if (err.code === "ECONNABORTED" || err.code === "ETIMEDOUT") {
    return new ApiError(
      504,
      "Weather API vaxtında cavab vermədi",
      "WEATHER_API_TIMEOUT",
    );
  }

  // Qalan hallar: internet yoxdur, ünvan tapılmır və s.
  return new ApiError(
    503,
    "Weather API-yə qoşulmaq mümkün olmadı",
    "WEATHER_API_UNAVAILABLE",
  );
}

// Bütün sorğular bu ümumi funksiyadan keçir.
// path   — baseURL-dən sonrakı hissə, məs. '/data/2.5/weather'
// params — URL-ə əlavə olunacaq query parametrləri, məs. { lat, lon, units, lang }
async function request(path, params) {
  try {
    // client.get → GET sorğusu. axios params obyektini URL-ə özü çevirir:
    // /data/2.5/weather?lat=40.37&lon=49.83&units=metric&lang=az&appid=AÇAR
    const { data } = await client.get(path, {
      // ...params — gələn parametrləri kopyalayır, üstünə API açarını (appid) əlavə edirik
      params: { ...params, appid: config.weather.apiKey },
    });
    // Yalnız cavabın gövdəsini (JSON) qaytarırıq
    return data;
  } catch (err) {
    // Xətanı ApiError-a çevirib yenidən atırıq (errorHandler tutacaq)
    throw toApiError(err);
  }
}

/** Şəhər adına görə koordinatları tapır (Geocoding API). */
// limit — neçə nəticə qaytarılsın (autocomplete üçün 5, hava üçün 1)
// Cavab massivdir: [{ name, local_names, lat, lon, country, state }, ...]
// Şəhər tapılmasa — boş massiv [] qayıdır.
function geocodeCity(city, limit = 5) {
  return request("/geo/1.0/direct", { q: city, limit });
}

/** Hazırkı hava (Current Weather API). */
// units — 'metric' | 'imperial' | 'standard', lang — 'az' | 'en' | 'ru' | 'tr'
function getCurrentWeather({ lat, lon, units, lang }) {
  return request("/data/2.5/weather", { lat, lon, units, lang });
}

/** 5 günlük / 3 saatlıq proqnoz (5 Day Forecast API) — 40 nöqtə qaytarır. */
// 5 gün × 8 nöqtə (hər 3 saatdan bir) = 40 nöqtə. formatters.js bunları günlərə bölür.
function getForecast({ lat, lon, units, lang }) {
  return request("/data/2.5/forecast", { lat, lon, units, lang });
}

module.exports = { geocodeCity, getCurrentWeather, getForecast };
