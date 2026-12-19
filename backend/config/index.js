const path = require('path');

// Gizli açarlar bu fayldadır: backend/config/config.env
require('dotenv').config({ path: path.join(__dirname, 'config.env'), quiet: true });

const { SUPPORTED_UNITS, SUPPORTED_LANGS } = require('./constants');

const toList = (value) =>
  String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,

  // Frontend ünvanları (vergüllə bir neçəsini yazmaq olar). "*" hamısına icazə verir.
  clientUrls: toList(process.env.CLIENT_URL || 'http://localhost:5173'),

  weather: {
    apiKey: process.env.OPENWEATHER_API_KEY,
    baseUrl: process.env.OPENWEATHER_BASE_URL || 'https://api.openweathermap.org',
    defaultUnits: process.env.DEFAULT_UNITS || 'metric',
    defaultLang: process.env.DEFAULT_LANG || 'az',
    timeoutMs: Number(process.env.WEATHER_API_TIMEOUT_MS) || 8000,
  },

  cache: {
    // Hava məlumatı nə qədər müddət cache-də saxlanılsın (dəqiqə)
    weatherTtlSeconds: (Number(process.env.CACHE_TTL_MINUTES) || 10) * 60,
    // Şəhər axtarışı (geocoding) nəticələri az dəyişir, 7 gün saxlayırıq
    geoTtlSeconds: 7 * 24 * 60 * 60,
  },

  rateLimit: {
    windowMs: 15 * 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX) || 100,
  },
};

/**
 * Server başlamazdan əvvəl vacib .env dəyişənlərini yoxlayır.
 * Səhv olarsa, aydın mesajla xəta atır.
 */
function validateConfig({ requireDb = true } = {}) {
  const missing = [];
  if (requireDb && !config.mongoUri) missing.push('MONGO_URI');
  if (!config.weather.apiKey) missing.push('OPENWEATHER_API_KEY');

  if (missing.length) {
    throw new Error(
      `config/config.env faylında bu dəyişənlər yoxdur: ${missing.join(', ')}. ` +
        'Faylı yoxlayın (nümunə README.md-dədir).'
    );
  }

  if (!SUPPORTED_UNITS.includes(config.weather.defaultUnits)) {
    throw new Error(`DEFAULT_UNITS yanlışdır. Mümkün dəyərlər: ${SUPPORTED_UNITS.join(', ')}`);
  }
  if (!SUPPORTED_LANGS.includes(config.weather.defaultLang)) {
    throw new Error(`DEFAULT_LANG yanlışdır. Mümkün dəyərlər: ${SUPPORTED_LANGS.join(', ')}`);
  }
}

module.exports = config;
module.exports.validateConfig = validateConfig;