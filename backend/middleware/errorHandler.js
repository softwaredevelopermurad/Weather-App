// 📁 backend/middleware/errorHandler.js

// ============================================================
//  XƏTA İDARƏSİ
// ------------------------------------------------------------
//  notFound     → heç bir route-a uyğun gəlməyən sorğular üçün 404 yaradır
//  errorHandler → bütün xətaları tutur və frontend-ə EYNİ formatda cavab qaytarır
//
//  app.js-də ən sonda qoşulur:
//    app.use(notFound);
//    app.use(errorHandler);
//  Express qaydası: 4 parametrli (err, req, res, next) funksiya xəta middleware-i sayılır.
//
//  Niyə ən sonda? Express middleware-ləri yazıldığı SIRA ilə yoxlayır:
//    app.use("/api", apiLimiter, routes);   ← əvvəl route-lar
//    app.use(notFound);                     ← heç bir route uyğun gəlmədisə
//    app.use(errorHandler);                 ← hər hansı xəta olubsa
//  notFound route-lardan əvvəl yazılsaydı, BÜTÜN sorğulara 404 qaytarardı.
//
//  Xəta buraya necə gəlib çatır (3 yol):
//    1) next(xəta)                  → validators.js, rateLimiter.js, notFound
//    2) throw xəta (async funksiyada) → controller-lər (Express 5 özü tutur)
//    3) Express-in öz xətaları      → məs. express.json() səhv JSON-da
//
//  Cavab nümunələri:
//    404 → { "success": false, "error": { "code": "CITY_NOT_FOUND",
//                                         "message": "\"Bakuu\" adlı şəhər tapılmadı" } }
//    400 → { "success": false, "error": { "code": ..., "message": "Sorğu parametrləri yanlışdır",
//            "details": [ { "field": "lat", "message": "lat -90 ilə 90 arasında rəqəm olmalıdır" } ] } }
//    500 → { "success": false, "error": { "code": "INTERNAL_ERROR",
//                                         "message": "Serverdə gözlənilməz xəta baş verdi" } }
// ============================================================

// config — config.env (iş rejimi) lazımdır: stack-i yalnız development-də göstəririk
const config = require("../config");
// ApiError — öz xəta sinfimiz; "bu xətanı biz atmışıq" yoxlaması üçün lazımdır
const ApiError = require("../utils/ApiError");

/** Mövcud olmayan route-lar üçün 404 */
// Bu funksiyaya yalnız heç bir route sorğunu tutmayanda çatılır.
// next(xəta) — xətanı aşağıdakı errorHandler-ə ötürür.
// req.method      → "GET", "POST", "DELETE" ...
// req.originalUrl → tam ünvan (/api prefiksi və ?parametrlər daxil)
// Məs. səhv yazılmış ünvan: GET /api/wether?city=Baku
//   → 404 "Endpoint tapılmadı: GET /api/wether?city=Baku"
// Cavabı burada göndərmirik ki, formatı errorHandler bir yerdən idarə etsin.
function notFound(req, res, next) {
  next(
    ApiError.notFound(`Endpoint tapılmadı: ${req.method} ${req.originalUrl}`),
  );
}

/**
 * Bütün xətalar buraya gəlir və eyni formatda qaytarılır:
 * { success: false, error: { code, message, details? } }
 *
 * details? — "?" bu sahənin hər cavabda olmadığını bildirir (yalnız validasiya xətalarında).
 */
// "next" istifadə olunmur, amma Express-in bunu xəta middleware-i kimi tanıması üçün
// 4 parametr mütləq olmalıdır. Aşağıdakı sətir ESLint-in "istifadə olunmayan dəyişən"
// xəbərdarlığını söndürür.
// (Express funksiyanın neçə parametr gözlədiyinə baxır. 3 parametr yazsaq,
//  onu adi middleware sayar və xətalar buraya heç gəlməz.)
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // "let" — aşağıda error-u başqa xəta ilə əvəz edə bilərik ("const" olsa olmazdı).
  // err  — gələn orijinal xəta (log və stack üçün saxlanılır)
  // error — cavab üçün istifadə etdiyimiz xəta
  let error = err;

  // Yanlış JSON body
  // (frontend POST ilə səhv JSON göndərəndə express.json() bu tipdə xəta atır)
  // Məs. body: { "city": "Baku", }  ← sonda artıq vergül var, bu düzgün JSON deyil.
  // Belə xətanı öz ApiError-umuza çeviririk ki, aşağıda "tanınan xəta" kimi
  // 400 kodu və başa düşülən mesajla qaytarılsın.
  if (err.type === "entity.parse.failed") {
    error = ApiError.badRequest("JSON formatı yanlışdır");
  }

  // isKnown — bu xətanı biz özümüz atmışıq? (ApiError-dırmı?)
  // instanceof — obyektin həmin sinifdən yaradılıb-yaradılmadığını yoxlayır.
  //   true  → bizim xəta: mesajı istifadəçiyə göstərmək təhlükəsizdir
  //   false → gözlənilməz xəta (bug, baza xətası ...): mesajı gizlədirik
  const isKnown = error instanceof ApiError;
  // Status kodu: ApiError-dırsa onun kodu, deyilsə xətanın öz statusu, o da yoxdursa 500
  // "şərt ? A : B" — şərt doğrudursa A, deyilsə B (qısa if/else).
  // Bəzi kitabxanalar xətaya status yazır: məs. express.json() çox böyük body-də 413 verir.
  // ⚠ Qeyd: belə ApiError olmayan 4xx xətalarda (məs. 413) status düzgün olur, amma
  //   aşağıda code "INTERNAL_ERROR", mesaj isə "Serverdə gözlənilməz xəta" yazılır.
  const statusCode = isKnown
    ? error.statusCode
    : err.status || err.statusCode || 500;

  // Gözlənilməz server xətalarını (kodda bug və s.) konsola tam yazırıq ki, səbəbi tapaq
  // Tam obyekt (stack daxil) yazılır: hansı faylın hansı sətrində xəta olduğu görünür.
  // 4xx xətalar yazılmır — onlar istifadəçinin səhvidir, serverin yox.
  if (!isKnown && statusCode >= 500) {
    console.error("❌ Gözlənilməz xəta:", err);
  }

  // Cavabın gövdəsi.
  // Gözlənilməz xətada daxili mesajı göstərmirik (təhlükəsizlik üçün), ümumi mətn yazırıq.
  // Məs. baza xətasının mesajında server ünvanı və ya kolleksiya adları ola bilər —
  // bunları kənar adama göstərmək olmaz.
  const body = {
    success: false,
    error: {
      code: isKnown ? error.code : "INTERNAL_ERROR",
      message: isKnown ? error.message : "Serverdə gözlənilməz xəta baş verdi",
    },
  };

  // Validasiya səhvlərinin siyahısı varsa, cavaba əlavə edirik
  // details — validators.js-in yığdığı massiv: [{ field, message }, ...]
  // Frontend ona baxıb hər sahənin yanında öz səhvini göstərə bilər.
  if (isKnown && error.details) body.error.details = error.details;
  // Development rejimində gözlənilməz xətanın stack-ini də göstəririk (debug üçün).
  // Production-da göstərilmir — kodun daxili quruluşu kənara sızmasın.
  // stack — xətanın baş verdiyi funksiyaların və sətirlərin siyahısı.
  // NODE_ENV "test" və ya "production" olanda stack cavaba düşmür.
  if (!isKnown && config.env === "development") body.error.stack = err.stack;

  // Status kodu ilə JSON cavabı göndəririk
  // res.status(404) — HTTP status kodunu təyin edir, .json(body) — gövdəni göndərir.
  // Qeyd: cavabın bir hissəsi artıq göndərilibsə (res.headersSent), ikinci cavab
  // göndərmək olmur. Express sənədləri belə halda "return next(err)" yazmağı tövsiyə edir.
  // Bu layihədə controller-lər cavabı bir dəfədə göndərdiyi üçün bu hal nadirdir.
  res.status(statusCode).json(body);
}

// app.js-də: const { notFound, errorHandler } = require("./middleware/errorHandler");
module.exports = { notFound, errorHandler };
