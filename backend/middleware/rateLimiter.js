// 📁 backend/middleware/rateLimiter.js

const { rateLimit } = require('express-rate-limit');
const config = require('../config');
const ApiError = require('../utils/ApiError');

/**
 * Bir IP-dən 15 dəqiqədə maksimum RATE_LIMIT_MAX sorğu (default 100).
 * Weather API-nin gündəlik limitini qorumaq üçün vacibdir.
 */
const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  limit: config.rateLimit.max,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res, next) => {
    next(new ApiError(429, 'Çox sayda sorğu göndərildi. Bir az sonra yenidən cəhd edin.', 'TOO_MANY_REQUESTS'));
  },
});

module.exports = { apiLimiter };