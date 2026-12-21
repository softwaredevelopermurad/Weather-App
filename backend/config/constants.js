// 📁 backend/config/constants.js

// ============================================================
//  SABİTLƏR (constants)
// ------------------------------------------------------------
//  Layihə boyu dəyişməyən dəyərlər burada bir yerdə saxlanılır.
//  Belə olanda bir şeyi dəyişmək lazım gəlsə (məsələn, yeni dil əlavə etmək),
//  yalnız bu faylı düzəltmək kifayət edir.
//
//  config.env ilə fərqi:
//    config.env   → mühitə görə dəyişən və ya GİZLİ dəyərlər (port, şifrə, API açarı).
//                   git-ə göndərilmir.
//    constants.js → hər yerdə eyni olan, gizli olmayan dəyərlər (dillər, gün adları).
//                   Adi kod faylıdır, git-ə göndərilir.
//
//  Adların BÖYÜK_HƏRFLƏ yazılması ənənədir və "bu dəyər proqram işləyərkən
//  dəyişmir" mənasını verir.
//  Qeyd: const massivi "dondurmur" — SUPPORTED_LANGS.push("de") yenə işləyər.
//  const yalnız dəyişənə başqa dəyər mənimsədilməsini qadağan edir. Ona görə
//  bu dəyərləri başqa fayllarda dəyişməyin, yalnız burada düzəldin.
//
//  Bu faylı kim istifadə edir:
//    - config/index.js          → default dil və vahidin düzgün olub-olmadığını yoxlayır
//    - middleware/validators.js → ?units= və ?lang= parametrlərini yoxlayır
//    - utils/formatters.js      → vahid işarələri, gün adları, külək istiqaməti
//
//  İstifadə:
//    const { SUPPORTED_UNITS, DAY_NAMES } = require("../config/constants");
//    Fiqurlu mötərizə ({ ... }) — "destructuring": export olunan obyektdən
//    yalnız lazım olan sahələri ayrıca dəyişən kimi götürür.
// ============================================================


// ---------------- 1) Ölçü vahidləri ----------------

// Temperatur vahidləri. OpenWeatherMap "units" parametri üçün yalnız bu 3 dəyəri qəbul edir.
// metric = °C, m/s | imperial = °F, mph | standard = Kelvin, m/s
//
// Sorğu boyu necə işlənir (nümunə):
//   1) Frontend sorğu göndərir:   ...?city=Baku&units=imperial
//   2) validators.js yoxlayır:    SUPPORTED_UNITS.includes("imperial") → true → keçir
//                                 "celsius" gəlsə → false → xəta cavabı (adətən 400)
//   3) Dəyər OpenWeatherMap-ə ötürülür: ...&units=imperial → temperatur °F ilə gəlir
//   4) units göndərilməyibsə, config.weather.defaultUnits ("metric") işlənir.
// OpenWeatherMap-ə units heç göndərilməsə, o özü Kelvin (standard) qaytarır —
// bizdə default "metric" olmasının səbəbi budur.
const SUPPORTED_UNITS = ["metric", "imperial", "standard"];


// ---------------- 2) Dillər ----------------

// İcazə verilən dillər (?lang=az).
// OpenWeatherMap bu dillərdə hava təsvirini qaytarır
// Yeni dil əlavə etsəniz, aşağıdakı DAY_NAMES-ə də həmin dildə gün adlarını yazın.
//
// "Hava təsviri" — məs. lang=en → "few clouds", lang=az → eyni təsvir Azərbaycan dilində.
// OpenWeatherMap daha çox dili dəstəkləyir, amma biz yalnız gün adlarını
// yazdığımız dilləri buraxırıq. Əks halda DAY_NAMES[lang] undefined olar və
// gün adı göstərilə bilməz.
// Yeni dil əlavə etmək — 2 addım:
//   1) bu massivə dil kodunu əlavə edin, məs. "de"
//   2) DAY_NAMES-ə yazın:  de: ["Sonntag", "Montag", ...]
const SUPPORTED_LANGS = ["az", "en", "ru", "tr"];


// ---------------- 3) Vahid işarələri ----------------

// Hər vahid üçün frontend-də göstəriləcək işarələr.
// Cavabda "units" sahəsi kimi qaytarılır ki, frontend "12°C" və ya "5 m/s" yaza bilsin.
//
// Bu, obyektdir (açar → dəyər cədvəli). Dəyəri belə götürürük:
//   UNIT_LABELS["imperial"]          → { temperature: "°F", windSpeed: "mph" }
//   UNIT_LABELS[units].temperature   → "°C"   (units = "metric" olanda)
// API cavabında təxminən belə görünür:
//   "units": { "temperature": "°C", "windSpeed": "m/s" }
// Frontend-də məs.:  `${data.temperature}${data.units.temperature}`  → "12°C"
// Kelvin üçün "°" işarəsi yazılmır — düzgün yazılış sadəcə "K"-dır (məs. 285 K).
const UNIT_LABELS = {
  metric: { temperature: "°C", windSpeed: "m/s" },
  imperial: { temperature: "°F", windSpeed: "mph" },
  standard: { temperature: "K", windSpeed: "m/s" },
};


// ---------------- 4) Həftənin günləri ----------------

// Həftənin günləri (0 = Bazar)
// JavaScript-də Date.getUTCDay() 0-dan (Bazar) 6-ya (Şənbə) qədər rəqəm qaytarır,
// ona görə hər massiv Bazar günü ilə başlayır. Məsələn: DAY_NAMES.az[1] → "Bazar ertəsi".
//
// Müraciət iki addımlıdır — əvvəl dil, sonra günün nömrəsi:
//   DAY_NAMES["en"][3]                → "Wednesday"
//   DAY_NAMES[lang][date.getUTCDay()]
// OpenWeatherMap vaxtı "dt" sahəsində Unix saniyə ilə verir (1970-dən bəri keçən saniyə).
// JavaScript isə millisaniyə gözləyir, ona görə 1000-ə vurulur:
//   new Date(dt * 1000).getUTCDay()
// Diqqət: getUTCDay() günü UTC-yə (Qrinviç vaxtına) görə hesablayır. Şəhərin
// YERLİ gününü almaq üçün adətən API-nin "timezone" sahəsi (UTC-dən fərq, saniyə ilə;
// proqnoz cavabında city.timezone) əlavə olunur:
//   new Date((dt + timezone) * 1000).getUTCDay()
// Məs. Bakıda (UTC+4) gecə saat 02:00 olanda UTC-də hələ əvvəlki günün 22:00-ıdır.
const DAY_NAMES = {
  az: [
    "Bazar",
    "Bazar ertəsi",
    "Çərşənbə axşamı",
    "Çərşənbə",
    "Cümə axşamı",
    "Cümə",
    "Şənbə",
  ],
  en: [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ],
  ru: [
    "Воскресенье",
    "Понедельник",
    "Вторник",
    "Среда",
    "Четверг",
    "Пятница",
    "Суббота",
  ],
  tr: [
    "Pazar",
    "Pazartesi",
    "Salı",
    "Çarşamba",
    "Perşembe",
    "Cuma",
    "Cumartesi",
  ],
};


// ---------------- 5) Külək istiqaməti ----------------

// Külək istiqamətləri: 360° dairə 8 bərabər hissəyə bölünür (hər biri 45°).
// N = şimal, NE = şimal-şərq, E = şərq, SE = cənub-şərq,
// S = cənub, SW = cənub-qərb, W = qərb, NW = şimal-qərb.
// API küləyi dərəcə ilə verir (məs. 340°), formatters.js onu bu hərflərə çevirir.
//
// Sıra vacibdir: 0°-dən (şimal) başlayıb saat əqrəbi istiqamətində gedir.
// Çevirmə adətən belə edilir:
//   WIND_DIRECTIONS[Math.round(deg / 45) % 8]
//   deg = 340 → 340 / 45 = 7.56 → yuvarlaq 8 → 8 % 8 = 0 → "N"
//   deg = 100 → 100 / 45 = 2.22 → yuvarlaq 2             → "E"
//   (% 8 — 360°-yə yaxın dərəcələri yenidən 0-a, yəni "N"-ə qaytarır.)
// Hər istiqamət öz mərkəzindən ±22.5° sahəni tutur: N = 337.5°–22.5°, NE = 22.5°–67.5° ...
// Qeyd: "külək N" — külək ŞİMALDAN əsir deməkdir (meteorologiyada belə qəbul olunub).
const WIND_DIRECTIONS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];


// ---------------- 6) Proqnoz sayları ----------------

// Günlük proqnozda neçə gün qaytarılsın (bu gün də daxil olmaqla).
// OpenWeatherMap-in pulsuz "5 day / 3 hour forecast" sorğusu 40 nöqtə qaytarır
// (5 gün × gündə 8 nöqtə). formatters.js adətən bu nöqtələri günlərə qruplaşdırır
// və ilk FORECAST_DAYS günü götürür.
const FORECAST_DAYS = 5;
// Saatlıq proqnoz: 8 x 3 saat = növbəti 24 saat
// (OpenWeatherMap pulsuz planda proqnozu 3 saatlıq addımlarla verir.)
// İstifadə təxminən: list.slice(0, HOURLY_ITEMS) → siyahının ilk 8 elementi
const HOURLY_ITEMS = 8;


// ---------------- Export ----------------

// Sabitləri export edirik ki, digər fayllar require('../config/constants') ilə götürə bilsin.
// { SUPPORTED_UNITS, ... } qısa yazılışdır, tam forması belədir:
//   { SUPPORTED_UNITS: SUPPORTED_UNITS, SUPPORTED_LANGS: SUPPORTED_LANGS, ... }
// Burada yazılmayan sabit başqa fayldan görünməz.
module.exports = {
  SUPPORTED_UNITS,
  SUPPORTED_LANGS,
  UNIT_LABELS,
  DAY_NAMES,
  WIND_DIRECTIONS,
  FORECAST_DAYS,
  HOURLY_ITEMS,
};