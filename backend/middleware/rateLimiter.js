// 📁 backend/middleware/rateLimiter.js

// ============================================================
//  SORĞU LİMİTİ (rate limiter)
// ------------------------------------------------------------
//  Bir IP ünvanından qısa müddətdə çox sorğu gəlməsinin qarşısını alır.
//  Məsələn, kimsə skript ilə saniyədə 100 sorğu göndərsə, limit dolanda
//  server ona 429 cavabı qaytarır və OpenWeatherMap-ə sorğu getmir.
//
//  app.js-də bütün /api route-larına qoşulur: app.use('/api', apiLimiter, routes)
//
//  Necə işləyir:
//    - Hər IP üçün ayrıca sayğac saxlanılır (IP-ni req.ip-dən götürür).
//    - Hər sorğuda sayğac 1 artır. Cache-dən cavablanan sorğular da sayılır.
//    - Pəncərə (15 dəqiqə) bitəndə sayğac sıfırlanır.
//    - Sayğac limiti keçəndə sorğu route-a ümumiyyətlə çatmır, 429 qaytarılır.
//
//  Hazırkı config.env ilə: 15 dəqiqədə bir IP-dən 300 sorğu.
//  301-ci sorğunun cavabı:
//    429 { "success": false,
//          "error": { "code": "TOO_MANY_REQUESTS",
//                     "message": "Çox sayda sorğu göndərildi. Bir az sonra yenidən cəhd edin." } }
//
//  Bilmək lazım olanlar:
//    - Sayğaclar serverin yaddaşında saxlanılır (default "memory store"):
//      server yenidən başlayanda sıfırlanır; server bir neçə nüsxədə işləyirsə,
//      hər nüsxə ayrıca sayır. Belə halda Redis kimi ortaq store qoşulur.
//    - Server Nginx/load balancer arxasındadırsa, Express-də "trust proxy"
//      açılmalıdır, yoxsa hamı proxy-nin eyni IP-si ilə görünür və bir nəfər kimi
//      sayılır. config.env-də TRUST_PROXY var, amma config/index.js onu oxumur.
//    - config.env-də "test rejimində rate limit işləmir" yazılıb, amma bu faylda
//      test rejimi üçün istisna yoxdur. Belə istisna varsa, app.js-dədir.
// ============================================================

// express-rate-limit paketi — limit məntiqini hazır verir
// { rateLimit } — paketin adlı (named) export-u; v7 və yeni versiyalarda belə götürülür.
const { rateLimit } = require("express-rate-limit");
// config.rateLimit.windowMs və config.rateLimit.max buradan gəlir
const config = require("../config");
// ApiError — 429 xətasını öz formatımızda yaratmaq üçün
const ApiError = require("../utils/ApiError");

/**
 * Bir IP-dən 15 dəqiqədə maksimum RATE_LIMIT_MAX sorğu (default 100).
 * Weather API-nin gündəlik limitini qorumaq üçün vacibdir.
 *
 * rateLimit({...}) — ayarlara görə hazır middleware funksiyası (req, res, next) qaytarır.
 * Onu app.use(...) və ya router.get(...) içində adi middleware kimi işlətmək olar.
 */
const apiLimiter = rateLimit({
  // Zaman pəncərəsi (millisaniyə): 15 dəqiqə
  // config/index.js-də sabit yazılıb: 15 * 60 * 1000 = 900000
  windowMs: config.rateLimit.windowMs,
  // Bu pəncərədə bir IP-dən maksimum neçə sorğu
  // config.env-dəki RATE_LIMIT_MAX (hazırda 300). Köhnə versiyalarda bu seçimin adı "max" idi.
  limit: config.rateLimit.max,
  // Cavaba standart "RateLimit" başlıqlarını əlavə edir
  // (frontend neçə sorğunun qaldığını və limitin nə vaxt sıfırlanacağını görə bilər)
  // "draft-8" ilə cavabda belə başlıqlar olur (yoxlanılıb):
  //   RateLimit-Policy: "300-in-15min"; q=300; w=900; ...
  //   RateLimit:        "300-in-15min"; r=299; t=900
  //     r — qalan sorğu sayı, t — sayğacın sıfırlanmasına qalan saniyə
  standardHeaders: "draft-8",
  // Köhnə "X-RateLimit-*" başlıqlarını söndürür
  // (X-RateLimit-Limit, X-RateLimit-Remaining ... — standartdan əvvəlki köhnə format)
  legacyHeaders: false,
  // Limit dolanda nə olsun: 429 xətasını errorHandler-ə göndəririk ki,
  // cavab digər xətalarla eyni formatda olsun.
  // handler yazılmasa, paket öz düz mətn cavabını göndərərdi və frontend
  // { success, error } formatını gözlədiyi üçün onu düzgün oxumazdı.
  // new ApiError(status, mesaj, kod) — 3 parametr: HTTP status, istifadəçi mesajı, xəta kodu.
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

// app.js-də: const { apiLimiter } = require("./middleware/rateLimiter");
// Gələcəkdə ayrıca limiter lazım olsa (məs. login üçün daha sərt), eyni üsulla
// yaradıb bura əlavə etmək olar: module.exports = { apiLimiter, authLimiter };
module.exports = { apiLimiter };
