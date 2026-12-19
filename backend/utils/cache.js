// 📁 backend/utils/cache.js

// ============================================================
//  CACHE KÖMƏKÇİSİ
// ------------------------------------------------------------
//  getOrSet(açar, müddət, fetcher) — "cache-də varsa onu ver, yoxdursa API-dən gətir və yadda saxla".
//  weatherKey / geoKey               — cache açarlarını eyni formatda düzəldir.
//
//  Məlumat models/WeatherCache.js modeli ilə MongoDB-də saxlanılır.
//  Kim istifadə edir: controllers/weatherController.js
// ============================================================

const WeatherCache = require("../models/WeatherCache");

/**
 * Əvvəlcə cache-ə baxır. Varsa və vaxtı keçməyibsə onu qaytarır,
 * yoxdursa fetcher() ilə API-dən götürür və cache-ə yazır.
 *
 * Cache-də xəta olsa belə (məs. DB problemi) sorğu dayanmır — sadəcə API-dən götürülür.
 *
 * @returns {Promise<{ data: any, fromCache: boolean }>}
 */
// key        — cache açarı, məs. "current:40.38,49.83:metric:az"
// ttlSeconds — neçə saniyə saxlanılsın
// fetcher    — cache-də olmayanda məlumatı gətirən funksiya (məs. () => weatherApi.getForecast(...))
async function getOrSet(key, ttlSeconds, fetcher) {
  // 1-ci addım: cache-dən oxumağa çalışırıq
  try {
    // Bu açarla VƏ vaxtı hələ keçməmiş ($gt = "-dan böyük", yəni expiresAt > indi) sənədi axtarırıq.
    // .lean() — Mongoose obyekti yox, sadə JS obyekti qaytarır (daha sürətlidir).
    const cached = await WeatherCache.findOne({
      key,
      expiresAt: { $gt: new Date() },
    }).lean();
    // Tapıldısa — dərhal qaytarırıq, API-yə sorğu getmir
    if (cached) return { data: cached.data, fromCache: true };
  } catch (err) {
    // DB xətası olsa, sadəcə xəbərdarlıq yazırıq və davam edirik (API-dən götürəcəyik)
    console.warn(`⚠️  Cache oxunmadı (${key}): ${err.message}`);
  }

  // 2-ci addım: cache-də yoxdur — məlumatı API-dən gətiririk.
  // Burada xəta olsa (məs. şəhər tapılmadı), try/catch yoxdur — xəta yuxarıya, errorHandler-ə gedir.
  const data = await fetcher();

  // 3-cü addım: gələn məlumatı cache-ə yazırıq
  try {
    // updateOne + upsert: true → bu açarla sənəd varsa yenilə, yoxdursa yarat
    await WeatherCache.updateOne(
      { key },
      // expiresAt = indi + ttlSeconds (millisaniyəyə çevirmək üçün × 1000)
      { $set: { data, expiresAt: new Date(Date.now() + ttlSeconds * 1000) } },
      { upsert: true },
    );
  } catch (err) {
    // Yazmaq alınmasa da cavab istifadəçiyə gedir, sadəcə növbəti dəfə yenə API-yə sorğu gedəcək
    console.warn(`⚠️  Cache yazılmadı (${key}): ${err.message}`);
  }

  // fromCache: false — bu cavab təzə API-dən gəldi
  return { data, fromCache: false };
}

/** Koordinatları 2 rəqəmə yuvarlaqlaşdırırıq (~1 km) ki, yaxın sorğular eyni cache-i istifadə etsin. */
// type  — 'current' və ya 'forecast'
// units və lang da açara daxildir, çünki °C və °F cavabları fərqlidir, dillər də fərqlidir.
// Nəticə: "forecast:40.38,49.83:metric:az"
function weatherKey(type, { lat, lon }, units, lang) {
  return `${type}:${Number(lat).toFixed(2)},${Number(lon).toFixed(2)}:${units}:${lang}`;
}

// Şəhər axtarışı üçün açar. Kiçik hərfə çeviririk ki, "Baku" və "baku" eyni cache-i istifadə etsin.
// Nəticə: "geo:baku:1"
function geoKey(city, limit) {
  return `geo:${city.trim().toLowerCase()}:${limit}`;
}

module.exports = { getOrSet, weatherKey, geoKey };
