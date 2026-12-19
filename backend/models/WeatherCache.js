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
// ============================================================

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
    key: { type: String, required: true, unique: true },
    // API-nin xam (dəyişdirilməmiş) cavabı.
    // Mixed — istənilən formada JSON saxlamağa imkan verir (quruluşu əvvəlcədən bilinmir).
    data: { type: Schema.Types.Mixed, required: true },
    // Bu cache nə vaxt köhnəlir
    expiresAt: { type: Date, required: true },
  },
  // createdAt / updatedAt avtomatik əlavə olunur, "__v" sahəsi yoxdur
  { timestamps: true, versionKey: false },
);

// TTL (Time To Live) index — MongoDB-nin xüsusi funksiyası.
// expireAfterSeconds: 0 → expiresAt vaxtı çatan kimi MongoDB sənədi özü silir.
// Qeyd: MongoDB bunu təxminən dəqiqədə bir yoxlayır, ona görə utils/cache.js
// oxuyanda vaxtı ayrıca da yoxlayır (köhnə məlumat qaytarılmasın deyə).
weatherCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Model: kolleksiya adı avtomatik "weathercaches" olur.
module.exports = model("WeatherCache", weatherCacheSchema);
