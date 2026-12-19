// 📁 backend/utils/formatters.js

// ============================================================
//  FORMATLAYICILAR (formatters)
// ------------------------------------------------------------
//  OpenWeatherMap-in cavabı çox qarışıqdır (main.temp, weather[0].icon, sys.sunrise...).
//  Bu fayl həmin cavabı frontend üçün sadə, səliqəli obyektə çevirir.
//
//  Əsas funksiyalar:
//    formatGeoLocation → şəhər axtarışı nəticəsi    → { name, country, lat, lon ... }
//    formatCurrent     → hazırkı hava cavabı        → { location, current, units }
//    formatForecast    → 40 nöqtəlik proqnoz cavabı → { location, daily (5 gün), hourly (24 saat), units }
//
//  Kim istifadə edir: controllers/weatherController.js
// ============================================================

// Lazım olan sabitləri config/constants.js-dən götürürük
const {
  UNIT_LABELS,
  DAY_NAMES,
  WIND_DIRECTIONS,
  FORECAST_DAYS,
  HOURLY_ITEMS,
} = require("../config/constants");

/*
 * OpenWeatherMap-in xam cavabını frontend üçün sadə və səliqəli formata salır.
 * Vaxtlar şəhərin YERLİ vaxtı ilə qaytarılır (API "timezone" sahəsində saniyə ilə fərqi verir).
 */

// ---------- Kiçik köməkçi funksiyalar ----------

// Rəqəmi yuvarlaqlaşdırır (default: vergüldən sonra 1 rəqəm). Məs. 12.345 → 12.3
// Dəyər yoxdursa (null / undefined) və ya rəqəm deyilsə — null qaytarır.
// 10 ** digits — 10-un "digits" qüvvəti (digits = 1 olanda 10).
const round = (n, digits = 1) =>
  n == null || Number.isNaN(Number(n))
    ? null
    : Math.round(n * 10 ** digits) / 10 ** digits;

// Massivdəki rəqəmləri toplayır: sum([1, 2, 3]) → 6
const sum = (arr) => arr.reduce((acc, n) => acc + n, 0);

// Unix vaxtını şəhərin yerli vaxtına çevirib UTC metodları ilə oxuyuruq
// unix — saniyə ilə vaxt (API "dt" sahəsində belə verir)
// tz   — şəhərin UTC-dən fərqi, saniyə ilə (Bakı üçün +4 saat = 14400)
// Fəndi: vaxta tz əlavə edib UTC kimi oxuyuruq. Belə olanda serverin harada
// yerləşdiyindən asılı olmayaraq, həmişə şəhərin öz saatını alırıq.
const shiftToLocal = (unix, tz) => new Date((unix + tz) * 1000);
// toISOString() → "2026-12-18T14:00:00.000Z". slice ilə lazım olan hissəni kəsirik:
const localDate = (unix, tz) =>
  shiftToLocal(unix, tz).toISOString().slice(0, 10); // "2026-12-18"
const localTime = (unix, tz) =>
  shiftToLocal(unix, tz).toISOString().slice(11, 16); // "14:00"
// Yalnız saat (0–23), məs. 14
const localHour = (unix, tz) => shiftToLocal(unix, tz).getUTCHours();

// Mətnin birinci hərfini böyük edir: "açıq səma" → "Açıq səma"
function capitalize(text, lang) {
  if (!text) return "";
  // toLocaleUpperCase('az') "i" hərfini düzgün "İ" edir
  // (adi toUpperCase() "i"-ni "I" edərdi, Azərbaycan dilində bu səhvdir)
  return text.charAt(0).toLocaleUpperCase(lang) + text.slice(1);
}

// İkon kodundan (məs. "01d") şəkil linki düzəldir.
// Frontend-də <img src={iconUrl}> kimi birbaşa istifadə etmək olar.
function iconUrl(icon) {
  return icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : null;
}

// Küləyin dərəcəsini (0–360) istiqamət hərfinə çevirir.
// deg / 45 → 8 hissədən hansına düşür; Math.round → ən yaxına yuvarlaqlaşdırır;
// % 8 → 360°-ni yenidən 0-a (N) qaytarır. Məs. 340° → 7.56 → 8 → 8 % 8 = 0 → "N"
function windDirection(deg) {
  if (deg == null) return null;
  return WIND_DIRECTIONS[Math.round(deg / 45) % 8];
}

// Tarixdən ("2026-12-18") həftənin gününün adını qaytarır ("Cümə").
// Seçilmiş dil siyahıda yoxdursa, ingiliscə qaytarır.
function dayName(dateStr, lang) {
  const weekday = new Date(`${dateStr}T00:00:00Z`).getUTCDay();
  return (DAY_NAMES[lang] || DAY_NAMES.en)[weekday];
}

// API-nin weather[0] obyektini səliqəli "condition" obyektinə çevirir.
// weather = {} — dəyər gəlməsə boş obyekt götürülür ki, kod xəta verməsin.
// forceDay — true olanda gecə ikonunu gündüz ikonuna çevirir.
function formatCondition(weather = {}, lang, { forceDay = false } = {}) {
  // Günlük proqnozda həmişə gündüz ikonu göstəririk (01n -> 01d)
  // /n$/ — sondakı "n" hərfi (n = night/gecə, d = day/gündüz)
  const icon =
    forceDay && weather.icon ? weather.icon.replace(/n$/, "d") : weather.icon;
  return {
    // ?? null — dəyər yoxdursa null yaz (undefined əvəzinə, JSON-da daha aydın görünür)
    id: weather.id ?? null,
    main: weather.main ?? null, // "Clear", "Rain"... (həmişə ingiliscə — frontend-də fon/tema seçmək üçün)
    description: capitalize(weather.description, lang), // seçilmiş dildə: "Açıq səma"
    icon: icon ?? null,
    iconUrl: iconUrl(icon),
  };
}

// ---------- Əsas formatlayıcılar ----------

/** Geocoding nəticəsi -> məkan obyekti */
// geo.local_names — şəhərin müxtəlif dillərdəki adları: { az: 'Bakı', en: 'Baku', ru: 'Баку' }
// ?. (optional chaining) — local_names yoxdursa xəta vermir, undefined qaytarır.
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
  // Tez-tez istifadə olunan hissələri ayrıca dəyişənlərə çıxarırıq.
  // "|| {}" — hissə gəlməsə boş obyekt götürülür ki, main.temp yazanda xəta olmasın.
  const tz = raw.timezone ?? 0;
  const main = raw.main || {};
  const wind = raw.wind || {};
  const weather = raw.weather?.[0] || {};

  return {
    // Məkan məlumatı
    location: {
      name: raw.name,
      country: raw.sys?.country ?? null,
      lat: raw.coord?.lat,
      lon: raw.coord?.lon,
      // UTC-dən fərq (saniyə). Frontend şəhərin saatını göstərmək üçün istifadə edə bilər.
      timezoneOffset: tz,
    },
    // Hazırkı hava
    current: {
      // Məlumatın ölçüldüyü vaxt (unix, saniyə)
      dt: raw.dt,
      // Eyni vaxt ISO formatında, UTC ilə: "2026-12-18T17:13:19.000Z"
      updatedAt: new Date(raw.dt * 1000).toISOString(),
      // Şəhərin yerli saatı: "21:13"
      localTime: localTime(raw.dt, tz),
      // Temperaturlar (seçilmiş vahiddə: °C / °F / K)
      temperature: round(main.temp),
      feelsLike: round(main.feels_like), // hiss olunan temperatur
      tempMin: round(main.temp_min),
      tempMax: round(main.temp_max),
      // Hava vəziyyəti: təsvir, ikon və s.
      condition: formatCondition(weather, lang),
      humidity: main.humidity ?? null, // %
      pressure: main.pressure ?? null, // hPa
      // API görünmə məsafəsini metrlə verir, kilometrə çeviririk (10000 m → 10 km)
      visibilityKm:
        raw.visibility != null ? round(raw.visibility / 1000) : null,
      clouds: raw.clouds?.all ?? null, // %
      wind: {
        speed: round(wind.speed), // m/s (imperial-da mph)
        gust: round(wind.gust), // külək şiddətlənməsi (qısa müddətli ən yüksək sürət)
        deg: wind.deg ?? null, // istiqamət, dərəcə ilə
        direction: windDirection(wind.deg), // istiqamət, hərflə: "N", "SE"...
      },
      // Son 1 saatdakı yağıntı. Yağış/qar yoxdursa API bu sahəni ümumiyyətlə göndərmir → 0 yazırıq.
      precipitation: {
        rain1h: raw.rain?.["1h"] ?? 0, // mm
        snow1h: raw.snow?.["1h"] ?? 0, // mm
      },
      // Gün çıxma və batma — şəhərin yerli saatı ilə
      sunrise: raw.sys?.sunrise ? localTime(raw.sys.sunrise, tz) : null,
      sunset: raw.sys?.sunset ? localTime(raw.sys.sunset, tz) : null,
      // İkon "d" ilə bitirsə gündüzdür, "n" ilə bitirsə gecədir (frontend fonu dəyişə bilər)
      isDay: weather.icon ? weather.icon.endsWith("d") : true,
    },
    // Vahid işarələri: { temperature: '°C', windSpeed: 'm/s' }
    units: UNIT_LABELS[units],
  };
}

/** Bir günün 3 saatlıq nöqtələrindən günlük xülasə çıxarır */
// date  — "2026-12-19"
// items — həmin günə düşən 3 saatlıq nöqtələr (tam gündə 8 ədəd)
// today — bu günün tarixi (isToday-i hesablamaq üçün)
function summarizeDay(date, items, { tz, lang, today }) {
  // Günün "əsas" havası kimi saat 12:00-a ən yaxın nöqtəni götürürük
  // reduce — nöqtələri bir-bir müqayisə edib 12-yə ən yaxın olanı saxlayır
  const midday = items.reduce((best, item) =>
    Math.abs(localHour(item.dt, tz) - 12) <
    Math.abs(localHour(best.dt, tz) - 12)
      ? item
      : best,
  );

  // Gün ərzindəki ümumi yağıntı: hər nöqtənin 3 saatlıq yağış + qar miqdarını toplayırıq
  const precipitation = sum(
    items.map((i) => (i.rain?.["3h"] ?? 0) + (i.snow?.["3h"] ?? 0)),
  );

  return {
    date,
    dayName: dayName(date, lang),
    isToday: date === today,
    // ...items.map(...) — massivi ayrı-ayrı rəqəmlərə açır, Math.min/max onların ən kiçiyini/böyüyünü tapır
    tempMin: round(Math.min(...items.map((i) => i.main.temp_min))),
    tempMax: round(Math.max(...items.map((i) => i.main.temp_max))),
    // Orta rütubət: hamısını toplayıb sayına bölürük
    humidity: Math.round(sum(items.map((i) => i.main.humidity)) / items.length),
    // Gün ərzindəki ən güclü külək
    windSpeedMax: round(Math.max(...items.map((i) => i.wind?.speed ?? 0))),
    // pop (probability of precipitation) API-də 0–1 arası gəlir, faizə çeviririk (0.8 → 80)
    pop: Math.round(Math.max(...items.map((i) => i.pop ?? 0)) * 100), // yağıntı ehtimalı %
    precipitation: round(precipitation), // mm
    // Günün ikonu və təsviri (həmişə gündüz ikonu)
    condition: formatCondition(midday.weather?.[0], lang, { forceDay: true }),
  };
}

// Bir 3 saatlıq nöqtəni saatlıq proqnoz elementinə çevirir
function formatHourly(item, tz, lang) {
  return {
    dt: item.dt,
    date: localDate(item.dt, tz), // "2026-12-18"
    time: localTime(item.dt, tz), // "15:00"
    temperature: round(item.main.temp),
    feelsLike: round(item.main.feels_like),
    humidity: item.main.humidity,
    windSpeed: round(item.wind?.speed),
    pop: Math.round((item.pop ?? 0) * 100), // yağıntı ehtimalı %
    condition: formatCondition(item.weather?.[0], lang),
  };
}

/** /data/2.5/forecast cavabı -> { location, daily (5 gün), hourly (24 saat), units } */
function formatForecast(raw, { units, lang }) {
  // Proqnoz cavabında timezone "city" obyektinin içindədir
  const tz = raw.city?.timezone ?? 0;
  // 40 ədəd 3 saatlıq nöqtə
  const list = raw.list || [];
  // Şəhərdə bu günün tarixi (Date.now() millisaniyədir, / 1000 ilə saniyəyə çeviririk)
  const today = localDate(Math.floor(Date.now() / 1000), tz);

  // 3 saatlıq nöqtələri yerli tarixə görə qruplaşdırırıq
  // Map — açar/dəyər cədvəli: "2026-12-18" → [nöqtə, nöqtə, ...]
  // Map əlavə olunma sırasını saxlayır, ona görə günlər xronoloji sırada qalır.
  const byDate = new Map();
  for (const item of list) {
    const date = localDate(item.dt, tz);
    // Bu tarix üçün hələ siyahı yoxdursa — boş siyahı yaradırıq
    if (!byDate.has(date)) byDate.set(date, []);
    // Nöqtəni həmin günün siyahısına əlavə edirik
    byDate.get(date).push(item);
  }

  // [...byDate.entries()] — Map-i [[tarix, nöqtələr], ...] massivinə çevirir
  // .slice(0, FORECAST_DAYS) — ilk 5 günü götürürük (bu gün + 4 gün)
  // .map(...) — hər günü summarizeDay ilə xülasəyə çeviririk
  const daily = [...byDate.entries()]
    .slice(0, FORECAST_DAYS)
    .map(([date, items]) => summarizeDay(date, items, { tz, lang, today }));

  // İlk 8 nöqtə = növbəti 24 saat
  const hourly = list
    .slice(0, HOURLY_ITEMS)
    .map((item) => formatHourly(item, tz, lang));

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

// Kənardan lazım olanları export edirik (qalan köməkçi funksiyalar yalnız bu faylın içindədir)
module.exports = {
  round,
  windDirection,
  formatCondition,
  formatGeoLocation,
  formatCurrent,
  formatForecast,
};
