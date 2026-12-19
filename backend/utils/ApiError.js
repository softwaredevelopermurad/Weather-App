// 📁 backend/utils/ApiError.js

// ============================================================
//  XƏTA SİNFİ: ApiError
// ------------------------------------------------------------
//  Adi Error-dan fərqi: içində HTTP status kodu (400, 404, 502...) və
//  xəta kodu ("CITY_NOT_FOUND" kimi) saxlayır.
//
//  Necə işləyir:
//    throw new ApiError(404, 'Şəhər tapılmadı', 'CITY_NOT_FOUND');
//    → middleware/errorHandler.js bunu tutur və frontend-ə belə cavab qaytarır:
//      404 { success: false, error: { code: 'CITY_NOT_FOUND', message: 'Şəhər tapılmadı' } }
// ============================================================

/**
 * Gözlənilən (idarə olunan) xətalar üçün sinif.
 * errorHandler middleware bunu tutub düzgün status kodu ilə cavab qaytarır.
 */
// "extends Error" — JavaScript-in Error sinfindən miras alır (message, stack kimi sahələr gəlir)
class ApiError extends Error {
  // statusCode — HTTP status (400, 404, 500...)
  // message    — istifadəçiyə göstəriləcək mətn
  // code       — frontend-in yoxlaya biləcəyi sabit kod (default: 'ERROR')
  // details    — əlavə məlumat (məs. hansı sahələr səhvdir), istəyə bağlıdır
  constructor(statusCode, message, code = "ERROR", details) {
    // super(message) — valideyn sinfin (Error) konstruktorunu çağırır, this.message yaranır
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    // isOperational — bu xətanı biz özümüz bilərəkdən atmışıq (gözlənilən xətadır, kodda bug deyil)
    this.isOperational = true;
  }

  // static — obyekt yaratmadan sinfin üzərindən çağırılır: ApiError.badRequest(...)
  // Tez-tez lazım olan 400 xətası üçün qısa yol.
  static badRequest(message, details) {
    return new ApiError(400, message, "VALIDATION_ERROR", details);
  }

  // 404 xətası üçün qısa yol. code verilməsə 'NOT_FOUND' olur.
  static notFound(message, code = "NOT_FOUND") {
    return new ApiError(404, message, code);
  }
}

module.exports = ApiError;
