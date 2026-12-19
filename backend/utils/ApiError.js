// 📁 backend/utils/ApiError.js

/**
 * Gözlənilən (idarə olunan) xətalar üçün sinif.
 * errorHandler middleware bunu tutub düzgün status kodu ilə cavab qaytarır.
 */
class ApiError extends Error {
  constructor(statusCode, message, code = 'ERROR', details) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
  }

  static badRequest(message, details) {
    return new ApiError(400, message, 'VALIDATION_ERROR', details);
  }

  static notFound(message, code = 'NOT_FOUND') {
    return new ApiError(404, message, code);
  }
}

module.exports = ApiError;