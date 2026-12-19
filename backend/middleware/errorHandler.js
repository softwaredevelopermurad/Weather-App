// 📁 backend/middleware/errorHandler.js

const config = require('../config');
const ApiError = require('../utils/ApiError');

/** Mövcud olmayan route-lar üçün 404 */
function notFound(req, res, next) {
  next(ApiError.notFound(`Endpoint tapılmadı: ${req.method} ${req.originalUrl}`));
}

/**
 * Bütün xətalar buraya gəlir və eyni formatda qaytarılır:
 * { success: false, error: { code, message, details? } }
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let error = err;

  // Yanlış JSON body
  if (err.type === 'entity.parse.failed') {
    error = ApiError.badRequest('JSON formatı yanlışdır');
  }

  const isKnown = error instanceof ApiError;
  const statusCode = isKnown ? error.statusCode : err.status || err.statusCode || 500;

  if (!isKnown && statusCode >= 500) {
    console.error('❌ Gözlənilməz xəta:', err);
  }

  const body = {
    success: false,
    error: {
      code: isKnown ? error.code : 'INTERNAL_ERROR',
      message: isKnown ? error.message : 'Serverdə gözlənilməz xəta baş verdi',
    },
  };

  if (isKnown && error.details) body.error.details = error.details;
  if (!isKnown && config.env === 'development') body.error.stack = err.stack;

  res.status(statusCode).json(body);
}

module.exports = { notFound, errorHandler };