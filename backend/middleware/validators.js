// 📁 backend/middleware/validators.js

const mongoose = require('mongoose');
const config = require('../config');
const ApiError = require('../utils/ApiError');
const { SUPPORTED_UNITS, SUPPORTED_LANGS } = require('../config/constants');

/*
 * Sorğu parametrlərini yoxlayır və təmizlənmiş dəyərləri req.validated-ə yazır.
 * (Express 5-də req.query yalnız oxunandır, ona görə ayrıca sahədən istifadə edirik.)
 */

// ?city=a&city=b kimi təkrarlanan parametrlərdə birincini götürürük
const single = (value) => (Array.isArray(value) ? value[0] : value);
const isBlank = (value) => value === undefined || String(value).trim() === '';

function parseUnitsAndLang(query, errors) {
  const units = isBlank(single(query.units)) ? config.weather.defaultUnits : String(single(query.units)).trim();
  const lang = isBlank(single(query.lang)) ? config.weather.defaultLang : String(single(query.lang)).trim().toLowerCase();

  if (!SUPPORTED_UNITS.includes(units)) {
    errors.push({ field: 'units', message: `Mümkün dəyərlər: ${SUPPORTED_UNITS.join(', ')}` });
  }
  if (!SUPPORTED_LANGS.includes(lang)) {
    errors.push({ field: 'lang', message: `Mümkün dəyərlər: ${SUPPORTED_LANGS.join(', ')}` });
  }
  return { units, lang };
}

function parseCity(value, field, errors) {
  const city = String(value).trim();
  if (city.length < 2 || city.length > 100) {
    errors.push({ field, message: 'Şəhər adı 2-100 simvol arasında olmalıdır' });
    return null;
  }
  return city;
}

function parseLimit(value, { min, max, fallback }, errors) {
  if (isBlank(value)) return fallback;
  const limit = Number(value);
  if (!Number.isInteger(limit) || limit < min || limit > max) {
    errors.push({ field: 'limit', message: `limit ${min}-${max} arasında tam ədəd olmalıdır` });
    return fallback;
  }
  return limit;
}

/**
 * Hava sorğuları üçün: ?city=Baku  və ya  ?lat=40.4&lon=49.9
 * Əlavə: &units=metric|imperial|standard  &lang=az|en|ru|tr
 */
function validateWeatherQuery(req, res, next) {
  const errors = [];
  const city = single(req.query.city);
  const lat = single(req.query.lat);
  const lon = single(req.query.lon);
  const params = {};

  if (!isBlank(city)) {
    params.city = parseCity(city, 'city', errors);
  } else if (!isBlank(lat) || !isBlank(lon)) {
    const latNum = isBlank(lat) ? NaN : Number(lat);
    const lonNum = isBlank(lon) ? NaN : Number(lon);

    if (!Number.isFinite(latNum) || latNum < -90 || latNum > 90) {
      errors.push({ field: 'lat', message: 'lat -90 ilə 90 arasında rəqəm olmalıdır' });
    }
    if (!Number.isFinite(lonNum) || lonNum < -180 || lonNum > 180) {
      errors.push({ field: 'lon', message: 'lon -180 ilə 180 arasında rəqəm olmalıdır' });
    }
    params.lat = latNum;
    params.lon = lonNum;
  } else {
    errors.push({ field: 'city', message: 'city və ya lat/lon parametri tələb olunur' });
  }

  Object.assign(params, parseUnitsAndLang(req.query, errors));

  if (errors.length) return next(ApiError.badRequest('Sorğu parametrləri yanlışdır', errors));

  req.validated = params;
  next();
}

/** Şəhər axtarışı (autocomplete) üçün: ?q=Bak&limit=5&lang=az */
function validateSearchQuery(req, res, next) {
  const errors = [];
  const q = single(req.query.q);

  if (isBlank(q)) {
    errors.push({ field: 'q', message: 'Axtarış sözü (q) tələb olunur' });
  }

  const params = {
    q: isBlank(q) ? null : parseCity(q, 'q', errors),
    limit: parseLimit(single(req.query.limit), { min: 1, max: 5, fallback: 5 }, errors),
    lang: parseUnitsAndLang(req.query, errors).lang,
  };

  if (errors.length) return next(ApiError.badRequest('Sorğu parametrləri yanlışdır', errors));

  req.validated = params;
  next();
}

/** Tarixçə siyahısı üçün: ?limit=10 */
function validateListQuery(req, res, next) {
  const errors = [];
  const limit = parseLimit(single(req.query.limit), { min: 1, max: 50, fallback: 10 }, errors);

  if (errors.length) return next(ApiError.badRequest('Sorğu parametrləri yanlışdır', errors));

  req.validated = { limit };
  next();
}

/** URL-dəki :id düzgün MongoDB ObjectId-dirmi? */
function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new ApiError(400, 'Yanlış ID formatı', 'INVALID_ID'));
  }
  next();
}

module.exports = {
  validateWeatherQuery,
  validateSearchQuery,
  validateListQuery,
  validateObjectId,
};