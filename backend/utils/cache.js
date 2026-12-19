// 📁 backend/utils/cache.js

const WeatherCache = require('../models/WeatherCache');

/**
 * Əvvəlcə cache-ə baxır. Varsa və vaxtı keçməyibsə onu qaytarır,
 * yoxdursa fetcher() ilə API-dən götürür və cache-ə yazır.
 *
 * Cache-də xəta olsa belə (məs. DB problemi) sorğu dayanmır — sadəcə API-dən götürülür.
 *
 * @returns {Promise<{ data: any, fromCache: boolean }>}
 */
async function getOrSet(key, ttlSeconds, fetcher) {
  try {
    const cached = await WeatherCache.findOne({ key, expiresAt: { $gt: new Date() } }).lean();
    if (cached) return { data: cached.data, fromCache: true };
  } catch (err) {
    console.warn(`⚠️  Cache oxunmadı (${key}): ${err.message}`);
  }

  const data = await fetcher();

  try {
    await WeatherCache.updateOne(
      { key },
      { $set: { data, expiresAt: new Date(Date.now() + ttlSeconds * 1000) } },
      { upsert: true }
    );
  } catch (err) {
    console.warn(`⚠️  Cache yazılmadı (${key}): ${err.message}`);
  }

  return { data, fromCache: false };
}

/** Koordinatları 2 rəqəmə yuvarlaqlaşdırırıq (~1 km) ki, yaxın sorğular eyni cache-i istifadə etsin. */
function weatherKey(type, { lat, lon }, units, lang) {
  return `${type}:${Number(lat).toFixed(2)},${Number(lon).toFixed(2)}:${units}:${lang}`;
}

function geoKey(city, limit) {
  return `geo:${city.trim().toLowerCase()}:${limit}`;
}

module.exports = { getOrSet, weatherKey, geoKey };