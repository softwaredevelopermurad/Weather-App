// 📁 backend/middleware/validators.js

// ============================================================
//  YOXLAYICILAR (validators)
// ------------------------------------------------------------
//  Controller işə düşməzdən əvvəl sorğu parametrlərini yoxlayır.
//  Səhv varsa → 400 xətası qaytarılır və controller ümumiyyətlə çağırılmır.
//  Hər şey düzdürsə → təmizlənmiş dəyərlər req.validated-ə yazılır və next() ilə davam edilir.
//
//  Middleware nədir? (req, res, next) qəbul edən funksiyadır. Route-da controller-dən
//  əvvəl yazılır: router.get('/', validateWeatherQuery, getWeather)
//    next()      → növbəti funksiyaya (controller-ə) keç
//    next(xəta)  → birbaşa errorHandler-ə get
//
//  Kim istifadə edir: routers/weatherRouter.js, routers/historyRouter.js
// ============================================================

// mongoose — burada yalnız ObjectId-nin düzgünlüyünü yoxlamaq üçün lazımdır
const mongoose = require("mongoose");
const config = require("../config");
const ApiError = require("../utils/ApiError");
const { SUPPORTED_UNITS, SUPPORTED_LANGS } = require("../config/constants");

/*
 * Sorğu parametrlərini yoxlayır və təmizlənmiş dəyərləri req.validated-ə yazır.
 * (Express 5-də req.query yalnız oxunandır, ona görə ayrıca sahədən istifadə edirik.)
 */

// ---------- Köməkçi funksiyalar ----------

// ?city=a&city=b kimi təkrarlanan parametrlərdə birincini götürürük
// (belə halda Express dəyəri massiv kimi verir: ['a', 'b'])
const single = (value) => (Array.isArray(value) ? value[0] : value);
// Dəyər boşdurmu? (heç yazılmayıb və ya yalnız boşluqdan ibarətdir)
const isBlank = (value) => value === undefined || String(value).trim() === "";

// ?units= və ?lang= parametrlərini oxuyur və yoxlayır.
// Yazılmayıbsa — config.env-dəki default dəyər götürülür.
// errors — səhvləri bu massivə əlavə edirik (bütün səhvləri birdən göstərmək üçün).
function parseUnitsAndLang(query, errors) {
  const units = isBlank(single(query.units))
    ? config.weather.defaultUnits
    : String(single(query.units)).trim();
  // Dili kiçik hərfə çeviririk ki, "AZ" də qəbul olunsun
  const lang = isBlank(single(query.lang))
    ? config.weather.defaultLang
    : String(single(query.lang)).trim().toLowerCase();

  // İcazə verilən siyahıda deyilsə — səhv əlavə edirik
  if (!SUPPORTED_UNITS.includes(units)) {
    errors.push({
      field: "units",
      message: `Mümkün dəyərlər: ${SUPPORTED_UNITS.join(", ")}`,
    });
  }
  if (!SUPPORTED_LANGS.includes(lang)) {
    errors.push({
      field: "lang",
      message: `Mümkün dəyərlər: ${SUPPORTED_LANGS.join(", ")}`,
    });
  }
  return { units, lang };
}

// Şəhər adını yoxlayır: 2–100 simvol olmalıdır.
// field — səhv olsa hansı sahənin adını yazaq ('city' və ya 'q')
function parseCity(value, field, errors) {
  const city = String(value).trim();
  if (city.length < 2 || city.length > 100) {
    errors.push({
      field,
      message: "Şəhər adı 2-100 simvol arasında olmalıdır",
    });
    return null;
  }
  return city;
}

// ?limit= parametrini yoxlayır: min–max arası tam ədəd olmalıdır.
// Yazılmayıbsa və ya səhvdirsə — fallback (default) qaytarılır.
function parseLimit(value, { min, max, fallback }, errors) {
  if (isBlank(value)) return fallback;
  const limit = Number(value);
  // Number.isInteger — tam ədəddirmi? ("abc" → NaN, 2.5 → kəsr — ikisi də səhvdir)
  if (!Number.isInteger(limit) || limit < min || limit > max) {
    errors.push({
      field: "limit",
      message: `limit ${min}-${max} arasında tam ədəd olmalıdır`,
    });
    return fallback;
  }
  return limit;
}

// ---------- Middleware-lər ----------

/**
 * Hava sorğuları üçün: ?city=Baku  və ya  ?lat=40.4&lon=49.9
 * Əlavə: &units=metric|imperial|standard  &lang=az|en|ru|tr
 */
function validateWeatherQuery(req, res, next) {
  // Bütün səhvlər bura yığılır
  const errors = [];
  const city = single(req.query.city);
  const lat = single(req.query.lat);
  const lon = single(req.query.lon);
  // Təmizlənmiş dəyərlər bura yığılır
  const params = {};

  if (!isBlank(city)) {
    // 1-ci variant: şəhər adı verilib (city varsa, lat/lon-a baxılmır)
    params.city = parseCity(city, "city", errors);
  } else if (!isBlank(lat) || !isBlank(lon)) {
    // 2-ci variant: koordinat verilib (məs. brauzerin geolocation-u)
    // Biri boşdursa NaN olur və aşağıda səhv kimi tutulur
    const latNum = isBlank(lat) ? NaN : Number(lat);
    const lonNum = isBlank(lon) ? NaN : Number(lon);

    // Number.isFinite — həqiqi rəqəmdirmi? (NaN və Infinity keçmir)
    if (!Number.isFinite(latNum) || latNum < -90 || latNum > 90) {
      errors.push({
        field: "lat",
        message: "lat -90 ilə 90 arasında rəqəm olmalıdır",
      });
    }
    if (!Number.isFinite(lonNum) || lonNum < -180 || lonNum > 180) {
      errors.push({
        field: "lon",
        message: "lon -180 ilə 180 arasında rəqəm olmalıdır",
      });
    }
    params.lat = latNum;
    params.lon = lonNum;
  } else {
    // Heç biri verilməyib
    errors.push({
      field: "city",
      message: "city və ya lat/lon parametri tələb olunur",
    });
  }

  // units və lang-ı da yoxlayıb params-a əlavə edirik
  Object.assign(params, parseUnitsAndLang(req.query, errors));

  // Ən azı bir səhv varsa — 400 xətası ilə errorHandler-ə göndəririk.
  // details-də bütün səhvlərin siyahısı olur, frontend hansı sahənin səhv olduğunu görür.
  if (errors.length)
    return next(ApiError.badRequest("Sorğu parametrləri yanlışdır", errors));

  // Hər şey düzdür — controller req.validated-dən istifadə edəcək
  req.validated = params;
  next();
}

/** Şəhər axtarışı (autocomplete) üçün: ?q=Bak&limit=5&lang=az */
function validateSearchQuery(req, res, next) {
  const errors = [];
  const q = single(req.query.q);

  // q (axtarış sözü) mütləqdir
  if (isBlank(q)) {
    errors.push({ field: "q", message: "Axtarış sözü (q) tələb olunur" });
  }

  const params = {
    q: isBlank(q) ? null : parseCity(q, "q", errors),
    // OpenWeatherMap geocoding maksimum 5 nəticə qaytarır, ona görə limit 1–5
    limit: parseLimit(
      single(req.query.limit),
      { min: 1, max: 5, fallback: 5 },
      errors,
    ),
    // Burada yalnız dil lazımdır (şəhər adını həmin dildə qaytarmaq üçün)
    lang: parseUnitsAndLang(req.query, errors).lang,
  };

  if (errors.length)
    return next(ApiError.badRequest("Sorğu parametrləri yanlışdır", errors));

  req.validated = params;
  next();
}

/** Tarixçə siyahısı üçün: ?limit=10 */
function validateListQuery(req, res, next) {
  const errors = [];
  // 1–50 arası, yazılmasa 10
  const limit = parseLimit(
    single(req.query.limit),
    { min: 1, max: 50, fallback: 10 },
    errors,
  );

  if (errors.length)
    return next(ApiError.badRequest("Sorğu parametrləri yanlışdır", errors));

  req.validated = { limit };
  next();
}

/** URL-dəki :id düzgün MongoDB ObjectId-dirmi? */
// ObjectId — MongoDB-nin 24 simvollu ID formatı, məs. "65a1b2c3d4e5f6a7b8c9d0e1".
// Yoxlamasaq, "abc" kimi ID ilə sorğu Mongoose-da CastError (500) verərdi.
function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new ApiError(400, "Yanlış ID formatı", "INVALID_ID"));
  }
  next();
}

module.exports = {
  validateWeatherQuery,
  validateSearchQuery,
  validateListQuery,
  validateObjectId,
};
