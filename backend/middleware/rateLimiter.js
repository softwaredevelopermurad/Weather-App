// 📁 backend/middleware/rateLimiter.js

// ============================================================
//  SORĞU LİMİTİ (rate limiter)
// ------------------------------------------------------------
//  Bir IP ünvanından qısa müddətdə çox sorğu gəlməsinin qarşısını alır.
//  Məsələn, kimsə skript ilə saniyədə 100 sorğu göndərsə, limit dolanda
//  server ona 429 cavabı qaytarır və OpenWeatherMap-ə sorğu getmir.
//
//  app.js-də bütün /api route-larına qoşulur: app.use('/api', apiLimiter, routes)
// ============================================================

// express-rate-limit paketi — limit məntiqini hazır verir
const { rateLimit } = require("express-rate-limit");
const config = require("../config");
const ApiError = require("../utils/ApiError");

/**
 * Bir IP-dən 15 dəqiqədə maksimum RATE_LIMIT_MAX sorğu (default 100).
 * Weather API-nin gündəlik limitini qorumaq üçün vacibdir.
 */
const apiLimiter = rateLimit({
  // Zaman pəncərəsi (millisaniyə): 15 dəqiqə
  windowMs: config.rateLimit.windowMs,
  // Bu pəncərədə bir IP-dən maksimum neçə sorğu
  limit: config.rateLimit.max,
  // Cavaba standart "RateLimit" başlıqlarını əlavə edir
  // (frontend neçə sorğunun qaldığını və limitin nə vaxt sıfırlanacağını görə bilər)
  standardHeaders: "draft-8",
  // Köhnə "X-RateLimit-*" başlıqlarını söndürür
  legacyHeaders: false,
  // Limit dolanda nə olsun: 429 xətasını errorHandler-ə göndəririk ki,
  // cavab digər xətalarla eyni formatda olsun.
  handler: (req, res, next) => {
    next(
      new ApiError(
        429,
        "Çox sayda sorğu göndərildi. Bir az sonra yenidən cəhd edin.",
        "TOO_MANY_REQUESTS",
      ),
    );
  },
});

module.exports = { apiLimiter };
