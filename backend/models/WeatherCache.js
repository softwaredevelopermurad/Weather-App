// 📁 backend/models/WeatherCache.js

// ============================================================
//  MODEL: WeatherCache (API cavablarının cache-i)
// ------------------------------------------------------------
//  OpenWeatherMap-dən gələn cavabları müvəqqəti saxlayır.
//  Məsələn, 10 dəqiqə ərzində "Baku" 50 dəfə axtarılsa, API-yə yalnız 1 sorğu gedir,
//  qalan 49 cavab bazadan götürülür. Bu həm sürətlidir, həm də API limitini qoruyur.
//
//  Kim istifadə edir:
//    - utils/cache.js        → oxuyur və yazır
//    - scripts/clearCache.js → təmizləyir
//
//  Cache bazada (MongoDB) saxlanılır, serverin yaddaşında yox. Faydası:
//    - Server yenidən başlayanda cache itmir.
//    - Server bir neçə nüsxədə işləsə, hamısı eyni cache-i görür.
//
//  Bazada bir sənəd belə görünür:
//    {
//      "_id": ObjectId("..."),
//      "key": "current:40.38,49.83:metric:az",
//      "data": { ...OpenWeatherMap-in xam JSON cavabı... },
//      "expiresAt": ISODate("2026-12-21T15:30:00Z"),   ← yazılma anı + TTL (məs. 10 dəq)
//      "createdAt": ISODate("2026-12-21T15:20:00Z"),
//      "updatedAt": ISODate("2026-12-21T15:20:00Z")
//    }
//
//  Cache-in ömrü (config/index.js):
//    hava (current / forecast) → config.cache.weatherTtlSeconds (10 dəqiqə)
//    geocoding (şəhər axtarışı) → config.cache.geoTtlSeconds   (7 gün)
// ============================================================

// Schema — sənədin quruluşu, model — kolleksiya ilə işləyən obyekt
// (ətraflı izah SearchHistory.js-dədir)
const { Schema, model } = require("mongoose");

/**
 * Weather API cavablarının cache-i.
 * Eyni şəhər üçün hər dəfə API-yə sorğu göndərməmək üçün (gündəlik limit var).
 * expiresAt keçəndə MongoDB sənədi avtomatik silir (TTL index).
 */
const weatherCacheSchema = new Schema(
  {
    // Cache açarı, məs. "current:40.38,49.83:metric:az" və ya "geo:baku:1".
    // unique — eyni açarla iki sənəd olmasın.
    // Açarda vahid və dil var, çünki eyni şəhərin °C və °F cavabları fərqlidir.
    // Açarı utils/cache.js-dəki weatherKey() və geoKey() düzəldir.
    // unique index həm də açara görə axtarışı sürətləndirir (findOne({ key })).
    key: { type: String, required: true, unique: true },
    // API-nin xam (dəyişdirilməmiş) cavabı.
    // Mixed — istənilən formada JSON saxlamağa imkan verir (quruluşu əvvəlcədən bilinmir).
    // Qeyd: Mixed sahənin İÇİNİ dəyişsəniz (doc.data.temp = 5), Mongoose bunu
    // özü görmür — save()-dən əvvəl doc.markModified("data") yazmaq lazımdır.
    // Bütün data-nı yenisi ilə əvəz edəndə (və ya findOneAndUpdate ilə) bu problem yoxdur.
    data: { type: Schema.Types.Mixed, required: true },
    // Bu cache nə vaxt köhnəlir
    // Yazılanda hesablanır, məs.: new Date(Date.now() + ttlSeconds * 1000)
    expiresAt: { type: Date, required: true },
  },
  // createdAt / updatedAt avtomatik əlavə olunur, "__v" sahəsi yoxdur
  { timestamps: true, versionKey: false },
);

// TTL (Time To Live) index — MongoDB-nin xüsusi funksiyası.
// expireAfterSeconds: 0 → expiresAt vaxtı çatan kimi MongoDB sənədi özü silir.
// Qeyd: MongoDB bunu təxminən dəqiqədə bir yoxlayır, ona görə utils/cache.js
// oxuyanda vaxtı ayrıca da yoxlayır (köhnə məlumat qaytarılmasın deyə).
//
// Necə işləyir: MongoDB arxa planda ~60 saniyədən bir bu index-ə baxır və
// expiresAt + expireAfterSeconds vaxtı keçmiş sənədləri silir.
//   expireAfterSeconds: 0    → expiresAt anında silinməyə hazırdır
//   expireAfterSeconds: 3600 → expiresAt-dan 1 saat SONRA silinərdi
// Belə olanda köhnə cache-ləri silmək üçün ayrıca kod (cron, setInterval) lazım deyil,
// kolleksiya da sonsuz böyümür.
// TTL index yalnız Date tipli sahədə işləyir — expiresAt məhz Date-dir.
// { expiresAt: 1 } — 1 artan sıra deməkdir (TTL üçün sıranın fərqi yoxdur).
weatherCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Model: kolleksiya adı avtomatik "weathercaches" olur.
// İstifadə: const WeatherCache = require("../models/WeatherCache");
//   WeatherCache.findOne({ key })   → cache-də varmı?
//   WeatherCache.deleteMany({})     → bütün cache-i sil (scripts/clearCache.js)
module.exports = model("WeatherCache", weatherCacheSchema);
