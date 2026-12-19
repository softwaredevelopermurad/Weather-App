// 📁 backend/config/constants.js

// metric = °C, m/s | imperial = °F, mph | standard = Kelvin, m/s
const SUPPORTED_UNITS = ['metric', 'imperial', 'standard'];

// OpenWeatherMap bu dillərdə hava təsvirini qaytarır
const SUPPORTED_LANGS = ['az', 'en', 'ru', 'tr'];

const UNIT_LABELS = {
  metric: { temperature: '°C', windSpeed: 'm/s' },
  imperial: { temperature: '°F', windSpeed: 'mph' },
  standard: { temperature: 'K', windSpeed: 'm/s' },
};

// Həftənin günləri (0 = Bazar)
const DAY_NAMES = {
  az: ['Bazar', 'Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  ru: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'],
  tr: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
};

const WIND_DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

const FORECAST_DAYS = 5;
// Saatlıq proqnoz: 8 x 3 saat = növbəti 24 saat
const HOURLY_ITEMS = 8;

module.exports = {
  SUPPORTED_UNITS,
  SUPPORTED_LANGS,
  UNIT_LABELS,
  DAY_NAMES,
  WIND_DIRECTIONS,
  FORECAST_DAYS,
  HOURLY_ITEMS,
};