// 📁 backend/utils/formatters.js

const {
  UNIT_LABELS,
  DAY_NAMES,
  WIND_DIRECTIONS,
  FORECAST_DAYS,
  HOURLY_ITEMS,
} = require('../config/constants');

/*
 * OpenWeatherMap-in xam cavabını frontend üçün sadə və səliqəli formata salır.
 * Vaxtlar şəhərin YERLİ vaxtı ilə qaytarılır (API "timezone" sahəsində saniyə ilə fərqi verir).
 */

const round = (n, digits = 1) =>
  n == null || Number.isNaN(Number(n)) ? null : Math.round(n * 10 ** digits) / 10 ** digits;

const sum = (arr) => arr.reduce((acc, n) => acc + n, 0);

// Unix vaxtını şəhərin yerli vaxtına çevirib UTC metodları ilə oxuyuruq
const shiftToLocal = (unix, tz) => new Date((unix + tz) * 1000);
const localDate = (unix, tz) => shiftToLocal(unix, tz).toISOString().slice(0, 10); // "2026-12-18"
const localTime = (unix, tz) => shiftToLocal(unix, tz).toISOString().slice(11, 16); // "14:00"
const localHour = (unix, tz) => shiftToLocal(unix, tz).getUTCHours();

function capitalize(text, lang) {
  if (!text) return '';
  // toLocaleUpperCase('az') "i" hərfini düzgün "İ" edir
  return text.charAt(0).toLocaleUpperCase(lang) + text.slice(1);
}

function iconUrl(icon) {
  return icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : null;
}

function windDirection(deg) {
  if (deg == null) return null;
  return WIND_DIRECTIONS[Math.round(deg / 45) % 8];
}

function dayName(dateStr, lang) {
  const weekday = new Date(`${dateStr}T00:00:00Z`).getUTCDay();
  return (DAY_NAMES[lang] || DAY_NAMES.en)[weekday];
}

function formatCondition(weather = {}, lang, { forceDay = false } = {}) {
  // Günlük proqnozda həmişə gündüz ikonu göstəririk (01n -> 01d)
  const icon = forceDay && weather.icon ? weather.icon.replace(/n$/, 'd') : weather.icon;
  return {
    id: weather.id ?? null,
    main: weather.main ?? null, // "Clear", "Rain"... (həmişə ingiliscə — frontend-də fon/tema seçmək üçün)
    description: capitalize(weather.description, lang), // seçilmiş dildə: "Açıq səma"
    icon: icon ?? null,
    iconUrl: iconUrl(icon),
  };
}

/** Geocoding nəticəsi -> məkan obyekti */
function formatGeoLocation(geo, lang) {
  return {
    name: geo.local_names?.[lang] || geo.name, // "Bakı"
    originalName: geo.name, // "Baku"
    country: geo.country ?? null,
    state: geo.state ?? null,
    lat: geo.lat,
    lon: geo.lon,
  };
}

/** /data/2.5/weather cavabı -> { location, current, units } */
function formatCurrent(raw, { units, lang }) {
  const tz = raw.timezone ?? 0;
  const main = raw.main || {};
  const wind = raw.wind || {};
  const weather = raw.weather?.[0] || {};

  return {
    location: {
      name: raw.name,
      country: raw.sys?.country ?? null,
      lat: raw.coord?.lat,
      lon: raw.coord?.lon,
      timezoneOffset: tz,
    },
    current: {
      dt: raw.dt,
      updatedAt: new Date(raw.dt * 1000).toISOString(),
      localTime: localTime(raw.dt, tz),
      temperature: round(main.temp),
      feelsLike: round(main.feels_like),
      tempMin: round(main.temp_min),
      tempMax: round(main.temp_max),
      condition: formatCondition(weather, lang),
      humidity: main.humidity ?? null, // %
      pressure: main.pressure ?? null, // hPa
      visibilityKm: raw.visibility != null ? round(raw.visibility / 1000) : null,
      clouds: raw.clouds?.all ?? null, // %
      wind: {
        speed: round(wind.speed),
        gust: round(wind.gust),
        deg: wind.deg ?? null,
        direction: windDirection(wind.deg),
      },
      precipitation: {
        rain1h: raw.rain?.['1h'] ?? 0, // mm
        snow1h: raw.snow?.['1h'] ?? 0, // mm
      },
      sunrise: raw.sys?.sunrise ? localTime(raw.sys.sunrise, tz) : null,
      sunset: raw.sys?.sunset ? localTime(raw.sys.sunset, tz) : null,
      isDay: weather.icon ? weather.icon.endsWith('d') : true,
    },
    units: UNIT_LABELS[units],
  };
}

/** Bir günün 3 saatlıq nöqtələrindən günlük xülasə çıxarır */
function summarizeDay(date, items, { tz, lang, today }) {
  // Günün "əsas" havası kimi saat 12:00-a ən yaxın nöqtəni götürürük
  const midday = items.reduce((best, item) =>
    Math.abs(localHour(item.dt, tz) - 12) < Math.abs(localHour(best.dt, tz) - 12) ? item : best
  );

  const precipitation = sum(items.map((i) => (i.rain?.['3h'] ?? 0) + (i.snow?.['3h'] ?? 0)));

  return {
    date,
    dayName: dayName(date, lang),
    isToday: date === today,
    tempMin: round(Math.min(...items.map((i) => i.main.temp_min))),
    tempMax: round(Math.max(...items.map((i) => i.main.temp_max))),
    humidity: Math.round(sum(items.map((i) => i.main.humidity)) / items.length),
    windSpeedMax: round(Math.max(...items.map((i) => i.wind?.speed ?? 0))),
    pop: Math.round(Math.max(...items.map((i) => i.pop ?? 0)) * 100), // yağıntı ehtimalı %
    precipitation: round(precipitation), // mm
    condition: formatCondition(midday.weather?.[0], lang, { forceDay: true }),
  };
}

function formatHourly(item, tz, lang) {
  return {
    dt: item.dt,
    date: localDate(item.dt, tz),
    time: localTime(item.dt, tz),
    temperature: round(item.main.temp),
    feelsLike: round(item.main.feels_like),
    humidity: item.main.humidity,
    windSpeed: round(item.wind?.speed),
    pop: Math.round((item.pop ?? 0) * 100),
    condition: formatCondition(item.weather?.[0], lang),
  };
}

/** /data/2.5/forecast cavabı -> { location, daily (5 gün), hourly (24 saat), units } */
function formatForecast(raw, { units, lang }) {
  const tz = raw.city?.timezone ?? 0;
  const list = raw.list || [];
  const today = localDate(Math.floor(Date.now() / 1000), tz);

  // 3 saatlıq nöqtələri yerli tarixə görə qruplaşdırırıq
  const byDate = new Map();
  for (const item of list) {
    const date = localDate(item.dt, tz);
    if (!byDate.has(date)) byDate.set(date, []);
    byDate.get(date).push(item);
  }

  const daily = [...byDate.entries()]
    .slice(0, FORECAST_DAYS)
    .map(([date, items]) => summarizeDay(date, items, { tz, lang, today }));

  const hourly = list.slice(0, HOURLY_ITEMS).map((item) => formatHourly(item, tz, lang));

  return {
    location: {
      name: raw.city?.name,
      country: raw.city?.country ?? null,
      lat: raw.city?.coord?.lat,
      lon: raw.city?.coord?.lon,
      timezoneOffset: tz,
    },
    daily,
    hourly,
    units: UNIT_LABELS[units],
  };
}

module.exports = {
  round,
  windDirection,
  formatCondition,
  formatGeoLocation,
  formatCurrent,
  formatForecast,
};