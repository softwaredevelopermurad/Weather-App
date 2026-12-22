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
//  Niyə process.env-i hər yerdə birbaşa işlətmirik?
//    - Bütün ayarlar bir yerdə görünür: hansı dəyişən var, defaultu nədir.
//    - Mətn → rəqəm çevirməsi bir dəfə burada edilir, hər faylda təkrarlanmır.
//    - Dəyişənin adı dəyişsə, yalnız bu faylı düzəltmək kifayət edir.
//
//  İstifadə: const config = require('./config');   (app.js-də)
//            const config = require('../config');  (digər qovluqlardan)
//  Qeyd: require('../config') yazanda Node.js avtomatik config/index.js faylını açır.
//
//  Node.js hər faylı yalnız BİR DƏFƏ işlədir (ilk require zamanı) və nəticəni
//  yadda saxlayır ("module cache"). Yəni 10 fayl require('../config') yazsa da,
//  config.env bir dəfə oxunur və hamısı EYNİ config obyektini alır.
//
//  Hazırkı config.env ilə config obyekti belə alınır (yoxlanılıb):
//    {
//      env: "development",
//      port: 5000,
//      mongoUri: "mongodb+srv://...",
//      clientUrls: ["http://localhost:5173"],   ← CORS_ORIGINS oxunmur, aşağıya baxın
//      weather: {
//        apiKey: "...",
//        baseUrl: "https://api.openweathermap.org",
//        defaultUnits: "metric",
//        defaultLang: "az",
//        timeoutMs: 8000,
//      },
//      cache: { weatherTtlSeconds: 600, geoTtlSeconds: 604800 },
//      rateLimit: { windowMs: 900000, max: 300 },
//      validateConfig: [Function]               ← faylın sonunda əlavə olunur
//    }
// ============================================================

// path — Node.js-in daxili modulu, fayl yollarını düzgün birləşdirmək üçündür
// (Windows-da "\", Linux/Mac-da "/" fərqini özü həll edir).
// "Daxili" — npm install lazım deyil, Node.js ilə birlikdə gəlir.
const path = require("path");

// Gizli açarlar bu fayldadır: backend/config/config.env
// dotenv paketi faylı sətir-sətir oxuyur və hər "AD=dəyər" cütünü process.env.AD kimi yazır.
// __dirname — bu faylın olduğu qovluqdur (backend/config), ona görə serveri hansı
//             qovluqdan işə salsanız da, fayl həmişə düzgün tapılır.
//   path.join(__dirname, "config.env") → məs. "C:\layihe\backend\config\config.env"
//   (path verilməsə, dotenv terminalın açıq olduğu qovluqda ".env" faylını axtarardı.)
// quiet: true — dotenv-in konsola yazdığı əlavə məlumat mesajlarını söndürür.
//
// Bu çağırış faylın ƏN BAŞINDA olmalıdır: aşağıdakı process.env.X oxunuşları
// yalnız fayl yükləndikdən sonra dəyər tapır.
// Fayl tapılmasa dotenv xəta atmır, sadəcə heç nə yükləmir (production-da
// dəyişənlər platformadan gəldiyi üçün bu normaldır). Çatışmayan vacib
// dəyərləri aşağıdakı validateConfig() tutur.
// dotenv artıq mövcud olan process.env dəyişəninin üstünə yazmır.
require("dotenv").config({
  path: path.join(__dirname, "config.env"),
  quiet: true,
});

// İcazə verilən vahid və dillərin siyahısı (aşağıda validateConfig-də yoxlamaq üçün).
// "./constants" — eyni qovluqdakı constants.js (".js" uzantısını yazmaq lazım deyil).
const { SUPPORTED_UNITS, SUPPORTED_LANGS } = require("./constants");

// Vergüllə yazılmış mətni massivə çevirir.
// Məsələn: "http://a.com, http://b.com" → ['http://a.com', 'http://b.com']
//   .split(',')         → vergülə görə hissələrə bölür
//   .map(item.trim())   → hər hissənin əvvəl/sonundakı boşluqları silir
//   .filter(Boolean)    → boş qalan elementləri atır
//
// String(value || "") — value undefined və ya null olsa belə boş mətn alırıq,
// yoxsa undefined.split(...) xəta verərdi.
// Daha çox nümunə:
//   toList("a, b,,c")  → ["a", "b", "c"]   (iki vergül arasındakı boş hissə atıldı)
//   toList(undefined)  → []
// (value) => ... — "arrow function", funksiyanın qısa yazılışıdır.
const toList = (value) =>
  String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

// Bütün ayarlar bir obyektdə.
// "process.env.X || default" — əgər config.env-də X yazılmayıbsa, default dəyər götürülür.
// Number(...) — .env-dəki bütün dəyərlər mətn (string) olur, rəqəm lazım olanda çeviririk.
// Diqqət: "||" təkcə boş dəyəri yox, 0-ı və NaN-ı da "yoxdur" sayır:
//   Number("abc") → NaN → NaN || 5000 → 5000
//   Number("0")   → 0   → 0 || 5000   → 5000   (yəni 0 yazmaq mümkün olmur)
// Default yalnız undefined/null üçün lazımdırsa, "??" operatoru işlədilir.
const config = {
  // İş rejimi: "development" (inkişaf) və ya "production" (real server)
  // Başqa fayllarda məs.: if (config.env === "production") { ... }
  env: process.env.NODE_ENV || "development",
  // Serverin dinlədiyi port → http://localhost:5000
  // app.js-də: app.listen(config.port, ...)
  port: Number(process.env.PORT) || 5000,
  // MongoDB bağlantı ünvanı (default yoxdur — mütləq yazılmalıdır)
  // config/db.js-də: mongoose.connect(config.mongoUri, ...)
  // Yazılmayıbsa undefined olur və validateConfig() xəta atır.
  mongoUri: process.env.MONGO_URI,

  // Frontend ünvanları (vergüllə bir neçəsini yazmaq olar). "*" hamısına icazə verir.
  // app.js-də CORS üçün istifadə olunur: yalnız bu ünvanlardan brauzer API-yə müraciət edə bilər.
  // ⚠ Burada CLIENT_URL oxunur, amma config.env-də bu ad yoxdur — orada CORS_ORIGINS
  //   yazılıb. Ona görə default işləyir: ["http://localhost:5173"], :3000 isə bloklanır.
  //   Hər iki porta icazə lazımdırsa: ya config.env-ə CLIENT_URL=... əlavə edin,
  //   ya da burada process.env.CLIENT_URL-i process.env.CORS_ORIGINS ilə əvəz edin.
  clientUrls: toList(process.env.CLIENT_URL || "http://localhost:5173"),

  // OpenWeatherMap ayarları
  // İç-içə obyekt: config.weather.apiKey, config.weather.baseUrl ... kimi müraciət olunur.
  weather: {
    // API açarı (default yoxdur — mütləq yazılmalıdır)
    // Hər sorğuya "appid" parametri kimi əlavə olunur. validateConfig() yoxlayır.
    apiKey: process.env.OPENWEATHER_API_KEY,
    // API-nin əsas ünvanı
    // Sorğu ünvanı bundan qurulur, məs.: `${config.weather.baseUrl}/data/2.5/weather`
    // Testlərdə saxta (mock) serverə yönəltmək üçün dəyişdirilə bilər.
    baseUrl:
      process.env.OPENWEATHER_BASE_URL || "https://api.openweathermap.org",
    // Sorğuda ?units= yazılmasa, bu vahid istifadə olunur
    // Mümkün dəyərlər constants.js-dəki SUPPORTED_UNITS-dir; aşağıda yoxlanılır.
    defaultUnits: process.env.DEFAULT_UNITS || "metric",
    // Sorğuda ?lang= yazılmasa, bu dil istifadə olunur
    // Mümkün dəyərlər constants.js-dəki SUPPORTED_LANGS-dır; aşağıda yoxlanılır.
    defaultLang: process.env.DEFAULT_LANG || "az",
    // API bu müddətdə (millisaniyə) cavab verməsə, sorğu dayandırılır (8000 ms = 8 saniyə)
    // Məqsəd: OpenWeatherMap "donsa", istifadəçi sonsuz gözləməsin, xəta alsın.
    // Məs. axios-da:  axios.get(url, { timeout: config.weather.timeoutMs })
    timeoutMs: Number(process.env.WEATHER_API_TIMEOUT_MS) || 8000,
  },

  // Cache müddətləri (saniyə ilə saxlayırıq, çünki utils/cache.js saniyə gözləyir)
  // Cache — eyni sorğunun cavabını müvəqqəti saxlamaq. Məs. 10 dəqiqə ərzində
  // "Baku" üçün ikinci sorğu OpenWeatherMap-ə getmir, saxlanmış cavab qaytarılır:
  // cavab daha sürətli olur və API-nin pulsuz plandakı sorğu limitinə qənaət edilir.
  // TTL (Time To Live) — məlumatın cache-də "yaşama" müddəti; bitəndə köhnəlmiş sayılır.
  cache: {
    // Hava məlumatı nə qədər müddət cache-də saxlanılsın (dəqiqə)
    // Məsələn, 10 dəqiqə × 60 = 600 saniyə
    // config.env-də CACHE_TTL_MINUTES yazılmayıb → default 10 dəqiqə.
    weatherTtlSeconds: (Number(process.env.CACHE_TTL_MINUTES) || 10) * 60,
    // Şəhər axtarışı (geocoding) nəticələri az dəyişir, 7 gün saxlayırıq
    // 7 gün × 24 saat × 60 dəqiqə × 60 saniyə
    // = 604800 saniyə. Geocoding — şəhər adını koordinata (lat/lon) çevirmək.
    geoTtlSeconds: 7 * 24 * 60 * 60,
  },

  // Sorğu limiti (middleware/rateLimiter.js istifadə edir)
  // Limit keçiləndə server 429 "Too Many Requests" qaytarır.
  rateLimit: {
    // Zaman pəncərəsi: 15 dəqiqə (millisaniyə ilə)
    // 15 × 60 × 1000 = 900000 ms.
    // ⚠ Sabit yazılıb: config.env-dəki RATE_LIMIT_WINDOW_MINUTES burada oxunmur.
    windowMs: 15 * 60 * 1000,
    // Bu pəncərədə bir IP-dən maksimum sorğu sayı
    // config.env-də RATE_LIMIT_MAX=300 → 300 (yazılmasa 100).
    max: Number(process.env.RATE_LIMIT_MAX) || 100,
  },

  // Qeyd: config.env-dəki JWT_ACCESS_SECRET, JWT_ACCESS_EXPIRES_IN,
  // REFRESH_TOKEN_EXPIRES_DAYS, BCRYPT_SALT_ROUNDS, COOKIE_SAME_SITE, TRUST_PROXY,
  // LOG_LEVEL, AUTH_RATE_LIMIT_MAX bu obyektə daxil edilməyib. Onlar ya başqa
  // faylda birbaşa process.env-dən oxunur, ya da heç işlədilmir.
};

/**
 * Server başlamazdan əvvəl vacib .env dəyişənlərini yoxlayır.
 * Səhv olarsa, aydın mesajla xəta atır.
 *
 * Niyə lazımdır? Açar yazılmayıbsa, server işə düşüb sonra hər sorğuda qəribə xəta
 * verməsin deyə, problemi ən başda göstəririk ("fail fast" prinsipi).
 *
 * requireDb: false — scripts/checkApiKey.js DB-yə qoşulmur, ona görə MONGO_URI-ni yoxlamır.
 *
 * Nə yoxlanılır:
 *   1) MONGO_URI yazılıbmı (yalnız requireDb true olanda)
 *   2) OPENWEATHER_API_KEY yazılıbmı
 *   3) DEFAULT_UNITS → SUPPORTED_UNITS siyahısındadırmı
 *   4) DEFAULT_LANG  → SUPPORTED_LANGS siyahısındadırmı
 * Nə yoxlanılmır: JWT_ACCESS_SECRET və digər auth dəyişənləri (onlar config-də yoxdur).
 *
 * Çağırış nümunələri:
 *   config.validateConfig();                      // app.js: hamısını yoxla
 *   config.validateConfig({ requireDb: false });  // checkApiKey.js: MONGO_URI-siz
 *
 * Parametrin yazılışı { requireDb = true } = {} belə işləyir:
 *   - heç nə verilməsə → "= {}" boş obyekt götürülür → requireDb default true olur
 *   - { requireDb: false } verilsə → requireDb = false
 *
 * Atılan xəta try/catch ilə tutulmasa, Node.js prosesi həmin mesajla dayanır.
 */
function validateConfig({ requireDb = true } = {}) {
  // Yazılmamış dəyişənlərin adlarını burada toplayırıq
  // Hamısını birdən yığırıq ki, istifadəçi bütün çatışmayanları bir dəfəyə görsün
  // (birini düzəldib yenidən başladanda növbətisini öyrənməsin).
  const missing = [];
  // !config.mongoUri — undefined və ya boş mətn ("") olanda true olur.
  if (requireDb && !config.mongoUri) missing.push("MONGO_URI");
  if (!config.weather.apiKey) missing.push("OPENWEATHER_API_KEY");

  // Ən azı biri çatışmırsa — xəta atırıq (app.js onu tutub konsola yazır və server dayanır)
  // missing.length 0 olanda false, 1 və daha çox olanda true sayılır.
  // join(", ") massivi mətnə çevirir:
  //   ["MONGO_URI", "OPENWEATHER_API_KEY"] → "MONGO_URI, OPENWEATHER_API_KEY"
  if (missing.length) {
    throw new Error(
      `config/config.env faylında bu dəyişənlər yoxdur: ${missing.join(", ")}. ` +
        "Faylı yoxlayın (nümunə README.md-dədir).",
    );
  }

  // DEFAULT_UNITS icazə verilən siyahıda deyilsə (məs. "celsius" yazılıbsa) — xəta
  // .includes(x) — massivdə x varsa true, yoxdursa false qaytarır.
  if (!SUPPORTED_UNITS.includes(config.weather.defaultUnits)) {
    throw new Error(
      `DEFAULT_UNITS yanlışdır. Mümkün dəyərlər: ${SUPPORTED_UNITS.join(", ")}`,
    );
  }
  // DEFAULT_LANG icazə verilən siyahıda deyilsə — xəta
  // Məs. DEFAULT_LANG=de yazılsa: "DEFAULT_LANG yanlışdır. Mümkün dəyərlər: az, en, ru, tr"
  if (!SUPPORTED_LANGS.includes(config.weather.defaultLang)) {
    throw new Error(
      `DEFAULT_LANG yanlışdır. Mümkün dəyərlər: ${SUPPORTED_LANGS.join(", ")}`,
    );
  }
}

// Əsas export — config obyekti: require('../config') → config
module.exports = config;
// validateConfig funksiyasını da həmin obyektə əlavə edirik: config.validateConfig()
// module.exports və config artıq EYNİ obyektdir, ona görə bu sətir config-ə yeni
// sahə əlavə edir. Nəticədə hər iki yazılış işləyir:
//   const config = require("../config");           config.validateConfig();
//   const { validateConfig } = require("../config");  validateConfig();
module.exports.validateConfig = validateConfig;
