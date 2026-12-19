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
// ============================================================

const config = require("../config");
const ApiError = require("../utils/ApiError");

/** Mövcud olmayan route-lar üçün 404 */
// Bu funksiyaya yalnız heç bir route sorğunu tutmayanda çatılır.
// next(xəta) — xətanı aşağıdakı errorHandler-ə ötürür.
function notFound(req, res, next) {
  next(
    ApiError.notFound(`Endpoint tapılmadı: ${req.method} ${req.originalUrl}`),
  );
}

/**
 * Bütün xətalar buraya gəlir və eyni formatda qaytarılır:
 * { success: false, error: { code, message, details? } }
 */
// "next" istifadə olunmur, amma Express-in bunu xəta middleware-i kimi tanıması üçün
// 4 parametr mütləq olmalıdır. Aşağıdakı sətir ESLint-in "istifadə olunmayan dəyişən"
// xəbərdarlığını söndürür.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let error = err;

  // Yanlış JSON body
  // (frontend POST ilə səhv JSON göndərəndə express.json() bu tipdə xəta atır)
  if (err.type === "entity.parse.failed") {
    error = ApiError.badRequest("JSON formatı yanlışdır");
  }

  // isKnown — bu xətanı biz özümüz atmışıq? (ApiError-dırmı?)
  const isKnown = error instanceof ApiError;
  // Status kodu: ApiError-dırsa onun kodu, deyilsə xətanın öz statusu, o da yoxdursa 500
  const statusCode = isKnown
    ? error.statusCode
    : err.status || err.statusCode || 500;

  // Gözlənilməz server xətalarını (kodda bug və s.) konsola tam yazırıq ki, səbəbi tapaq
  if (!isKnown && statusCode >= 500) {
    console.error("❌ Gözlənilməz xəta:", err);
  }

  // Cavabın gövdəsi.
  // Gözlənilməz xətada daxili mesajı göstərmirik (təhlükəsizlik üçün), ümumi mətn yazırıq.
  const body = {
    success: false,
    error: {
      code: isKnown ? error.code : "INTERNAL_ERROR",
      message: isKnown ? error.message : "Serverdə gözlənilməz xəta baş verdi",
    },
  };

  // Validasiya səhvlərinin siyahısı varsa, cavaba əlavə edirik
  if (isKnown && error.details) body.error.details = error.details;
  // Development rejimində gözlənilməz xətanın stack-ini də göstəririk (debug üçün).
  // Production-da göstərilmir — kodun daxili quruluşu kənara sızmasın.
  if (!isKnown && config.env === "development") body.error.stack = err.stack;

  // Status kodu ilə JSON cavabı göndəririk
  res.status(statusCode).json(body);
}

module.exports = { notFound, errorHandler };
