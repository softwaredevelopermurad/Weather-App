// 📁 backend/utils/weatherApi.js

const axios = require('axios');
const config = require('../config');
const ApiError = require('./ApiError');

/**
 * OpenWeatherMap API ilə işləyən client.
 * Docs: https://openweathermap.org/current , https://openweathermap.org/forecast5
 */
const client = axios.create({
  baseURL: config.weather.baseUrl,
  timeout: config.weather.timeoutMs,
});

/**
 * Axios xətasını başa düşülən ApiError-a çevirir.
 * Diqqət: axios xətasının içində API açarı (appid) var, ona görə onu olduğu kimi ötürmürük.
 */
function toApiError(err) {
  if (err.response) {
    const { status, data } = err.response;

    switch (status) {
      case 400:
        return new ApiError(400, `Weather API sorğunu qəbul etmədi: ${data?.message || 'yanlış parametr'}`, 'WEATHER_API_BAD_REQUEST');
      case 401:
        return new ApiError(502, 'Weather API açarı yanlışdır və ya hələ aktiv deyil', 'WEATHER_API_KEY_INVALID');
      case 404:
        return ApiError.notFound('Şəhər tapılmadı', 'CITY_NOT_FOUND');
      case 429:
        return new ApiError(503, 'Weather API limiti aşıldı, bir az sonra yenidən cəhd edin', 'WEATHER_API_RATE_LIMIT');
      default:
        return new ApiError(502, `Weather API xətası (${status})`, 'WEATHER_API_ERROR');
    }
  }

  if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
    return new ApiError(504, 'Weather API vaxtında cavab vermədi', 'WEATHER_API_TIMEOUT');
  }

  return new ApiError(503, 'Weather API-yə qoşulmaq mümkün olmadı', 'WEATHER_API_UNAVAILABLE');
}

async function request(path, params) {
  try {
    const { data } = await client.get(path, {
      params: { ...params, appid: config.weather.apiKey },
    });
    return data;
  } catch (err) {
    throw toApiError(err);
  }
}

/** Şəhər adına görə koordinatları tapır (Geocoding API). */
function geocodeCity(city, limit = 5) {
  return request('/geo/1.0/direct', { q: city, limit });
}

/** Hazırkı hava (Current Weather API). */
function getCurrentWeather({ lat, lon, units, lang }) {
  return request('/data/2.5/weather', { lat, lon, units, lang });
}

/** 5 günlük / 3 saatlıq proqnoz (5 Day Forecast API) — 40 nöqtə qaytarır. */
function getForecast({ lat, lon, units, lang }) {
  return request('/data/2.5/forecast', { lat, lon, units, lang });
}

module.exports = { geocodeCity, getCurrentWeather, getForecast };