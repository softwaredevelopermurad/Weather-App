// 📁 backend/config/index.js

// ============================================================
//  AYARLAR (config)
// ------------------------------------------------------------
//  1) config/config.env faylını oxuyur və içindəki dəyərləri process.env-ə yükləyir.
//  2) Bu dəyərlərdən bir "config" obyekti düzəldir. Layihənin qalan hissəsi
//     process.env-ə birbaşa yox, bu obyektə müraciət edir.
//  3) validateConfig() funksiyası server başlamazdan əvvəl vacib dəyərlərin
//     yazılıb-yazılmadığını yoxlayır.
//
//  İstifadə: const config = require('./config');   (app.js-də)
//            const config = require('../config');  (digər qovluqlardan)
//  Qeyd: require('../config') yazanda Node.js avtomatik config/index.js faylını açır.
// ============================================================

// path — Node.js-in daxili modulu, fayl yollarını düzgün birləşdirmək üçündür
// (Windows-da "\", Linux/Mac-da "/" fərqini özü həll edir).
const path = require("path");

// Gizli açarlar bu fayldadır: backend/config/config.env
// dotenv paketi faylı sətir-sətir oxuyur və hər "AD=dəyər" cütünü process.env.AD kimi yazır.
// __dirname — bu faylın olduğu qovluqdur (backend/config), ona görə serveri hansı
//             qovluqdan işə salsanız da, fayl həmişə düzgün tapılır.
// quiet: true — dotenv-in konsola yazdığı əlavə məlumat mesajlarını söndürür.
require("dotenv").config({
  path: path.join(__dirname, "config.env"),
  quiet: true,
});

// İcazə verilən vahid və dillərin siyahısı (aşağıda validateConfig-də yoxlamaq üçün).
const { SUPPORTED_UNITS, SUPPORTED_LANGS } = require("./constants");

// Vergüllə yazılmış mətni massivə çevirir.
// Məsələn: "http://a.com, http://b.com" → ['http://a.com', 'http://b.com']
//   .split(',')         → vergülə görə hissələrə bölür
//   .map(item.trim())   → hər hissənin əvvəl/sonundakı boşluqları silir
//   .filter(Boolean)    → boş qalan elementləri atır
const toList = (value) =>
  String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

// Bütün ayarlar bir obyektdə.
// "process.env.X || default" — əgər config.env-də X yazılmayıbsa, default dəyər götürülür.
// Number(...) — .env-dəki bütün dəyərlər mətn (string) olur, rəqəm lazım olanda çeviririk.
const config = {
  // İş rejimi: "development" (inkişaf) və ya "production" (real server)
  env: process.env.NODE_ENV || "development",
  // Serverin dinlədiyi port → http://localhost:5000
  port: Number(process.env.PORT) || 5000,
  // MongoDB bağlantı ünvanı (default yoxdur — mütləq yazılmalıdır)
  mongoUri: process.env.MONGO_URI,

  // Frontend ünvanları (vergüllə bir neçəsini yazmaq olar). "*" hamısına icazə verir.
  // app.js-də CORS üçün istifadə olunur: yalnız bu ünvanlardan brauzer API-yə müraciət edə bilər.
  clientUrls: toList(process.env.CLIENT_URL || "http://localhost:5173"),

  // OpenWeatherMap ayarları
  weather: {
    // API açarı (default yoxdur — mütləq yazılmalıdır)
    apiKey: process.env.OPENWEATHER_API_KEY,
    // API-nin əsas ünvanı
    baseUrl:
      process.env.OPENWEATHER_BASE_URL || "https://api.openweathermap.org",
    // Sorğuda ?units= yazılmasa, bu vahid istifadə olunur
    defaultUnits: process.env.DEFAULT_UNITS || "metric",
    // Sorğuda ?lang= yazılmasa, bu dil istifadə olunur
    defaultLang: process.env.DEFAULT_LANG || "az",
    // API bu müddətdə (millisaniyə) cavab verməsə, sorğu dayandırılır (8000 ms = 8 saniyə)
    timeoutMs: Number(process.env.WEATHER_API_TIMEOUT_MS) || 8000,
  },

  // Cache müddətləri (saniyə ilə saxlayırıq, çünki utils/cache.js saniyə gözləyir)
  cache: {
    // Hava məlumatı nə qədər müddət cache-də saxlanılsın (dəqiqə)
    // Məsələn, 10 dəqiqə × 60 = 600 saniyə
    weatherTtlSeconds: (Number(process.env.CACHE_TTL_MINUTES) || 10) * 60,
    // Şəhər axtarışı (geocoding) nəticələri az dəyişir, 7 gün saxlayırıq
    // 7 gün × 24 saat × 60 dəqiqə × 60 saniyə
    geoTtlSeconds: 7 * 24 * 60 * 60,
  },

  // Sorğu limiti (middleware/rateLimiter.js istifadə edir)
  rateLimit: {
    // Zaman pəncərəsi: 15 dəqiqə (millisaniyə ilə)
    windowMs: 15 * 60 * 1000,
    // Bu pəncərədə bir IP-dən maksimum sorğu sayı
    max: Number(process.env.RATE_LIMIT_MAX) || 100,
  },
};

/**
 * Server başlamazdan əvvəl vacib .env dəyişənlərini yoxlayır.
 * Səhv olarsa, aydın mesajla xəta atır.
 *
 * Niyə lazımdır? Açar yazılmayıbsa, server işə düşüb sonra hər sorğuda qəribə xəta
 * verməsin deyə, problemi ən başda göstəririk ("fail fast" prinsipi).
 *
 * requireDb: false — scripts/checkApiKey.js DB-yə qoşulmur, ona görə MONGO_URI-ni yoxlamır.
 */
function validateConfig({ requireDb = true } = {}) {
  // Yazılmamış dəyişənlərin adlarını burada toplayırıq
  const missing = [];
  if (requireDb && !config.mongoUri) missing.push("MONGO_URI");
  if (!config.weather.apiKey) missing.push("OPENWEATHER_API_KEY");

  // Ən azı biri çatışmırsa — xəta atırıq (app.js onu tutub konsola yazır və server dayanır)
  if (missing.length) {
    throw new Error(
      `config/config.env faylında bu dəyişənlər yoxdur: ${missing.join(", ")}. ` +
        "Faylı yoxlayın (nümunə README.md-dədir).",
    );
  }

  // DEFAULT_UNITS icazə verilən siyahıda deyilsə (məs. "celsius" yazılıbsa) — xəta
  if (!SUPPORTED_UNITS.includes(config.weather.defaultUnits)) {
    throw new Error(
      `DEFAULT_UNITS yanlışdır. Mümkün dəyərlər: ${SUPPORTED_UNITS.join(", ")}`,
    );
  }
  // DEFAULT_LANG icazə verilən siyahıda deyilsə — xəta
  if (!SUPPORTED_LANGS.includes(config.weather.defaultLang)) {
    throw new Error(
      `DEFAULT_LANG yanlışdır. Mümkün dəyərlər: ${SUPPORTED_LANGS.join(", ")}`,
    );
  }
}

// Əsas export — config obyekti: require('../config') → config
module.exports = config;
// validateConfig funksiyasını da həmin obyektə əlavə edirik: config.validateConfig()
module.exports.validateConfig = validateConfig;
