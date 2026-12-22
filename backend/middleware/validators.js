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
//
//  Bu faylda 4 middleware var:
//    validateWeatherQuery → /api/weather, /current, /forecast   (?city= və ya ?lat=&lon=)
//    validateSearchQuery  → /api/weather/search                 (?q=&limit=&lang=)
//    validateListQuery    → /api/history/recent, /popular       (?limit=)
//    validateObjectId     → DELETE /api/history/:id             (:id)
//
//  Niyə yoxlayırıq?
//    - Səhv parametr OpenWeatherMap-ə getməsin (boşuna sorğu və limit sərfi).
//    - Controller-də "bu dəyər rəqəmdirmi?" kimi yoxlamalar təkrarlanmasın.
//    - İstifadəçi nəyin səhv olduğunu dəqiq görsün (hansı sahə, niyə).
//
//  Hamısında eyni üsul işlədilir:
//    1) errors = [] — səhvləri yığmaq üçün boş massiv
//    2) hər parametri yoxla, səhv varsa errors-a { field, message } əlavə et
//    3) errors boş deyilsə → next(ApiError.badRequest(..., errors)) → 400
//    4) boşdursa → req.validated = təmiz dəyərlər; next()
//  Səhvlər birdən yığılır ki, istifadəçi hamısını bir cavabda görsün.
// ============================================================

// mongoose — burada yalnız ObjectId-nin düzgünlüyünü yoxlamaq üçün lazımdır
const mongoose = require("mongoose");
// config — default vahid və dil (config.weather.defaultUnits / defaultLang)
const config = require("../config");
// ApiError — 400 xətası yaratmaq üçün (ApiError.badRequest və new ApiError)
const ApiError = require("../utils/ApiError");
// İcazə verilən vahid və dillərin siyahısı (config/constants.js)
const { SUPPORTED_UNITS, SUPPORTED_LANGS } = require("../config/constants");

/*
 * Sorğu parametrlərini yoxlayır və təmizlənmiş dəyərləri req.validated-ə yazır.
 * (Express 5-də req.query yalnız oxunandır, ona görə ayrıca sahədən istifadə edirik.)
 *
 * req.query — URL-dəki "?" işarəsindən sonrakı parametrlər, hamısı MƏTN kimi:
 *   /api/weather?city=Baku&lat=40.4  →  req.query = { city: "Baku", lat: "40.4" }
 * req.validated — bizim yaratdığımız sahədir: yoxlanmış, düzgün tipə çevrilmiş dəyərlər
 *   (məs. lat artıq "40.4" mətni yox, 40.4 rəqəmidir).
 */

// ---------- Köməkçi funksiyalar ----------

// ?city=a&city=b kimi təkrarlanan parametrlərdə birincini götürürük
// (belə halda Express dəyəri massiv kimi verir: ['a', 'b'])
// Nümunə:  single("Baku") → "Baku"   |   single(["Baku", "Gəncə"]) → "Baku"
// Bunsuz String(["a", "b"]) → "a,b" olardı və gözlənilməz nəticə verərdi.
const single = (value) => (Array.isArray(value) ? value[0] : value);
// Dəyər boşdurmu? (heç yazılmayıb və ya yalnız boşluqdan ibarətdir)
// Nümunə:  isBlank(undefined) → true,  isBlank("") → true,
//          isBlank("   ") → true,      isBlank("Baku") → false
const isBlank = (value) => value === undefined || String(value).trim() === "";

// ?units= və ?lang= parametrlərini oxuyur və yoxlayır.
// Yazılmayıbsa — config.env-dəki default dəyər götürülür.
// errors — səhvləri bu massivə əlavə edirik (bütün səhvləri birdən göstərmək üçün).
//
// Massiv funksiyaya "istinad" kimi ötürülür: burada errors.push(...) etdikdə
// çağıran funksiyadakı EYNİ massiv dəyişir, ona görə nəticəni qaytarmağa ehtiyac yoxdur.
// Qaytarılan: { units, lang } — məs. { units: "metric", lang: "az" }
// Qeyd: dil kiçik hərfə çevrilir ("AZ" → "az"), vahid isə çevrilmir —
// ?units=Metric yazılsa, səhv sayılacaq.
function parseUnitsAndLang(query, errors) {
  // "şərt ? A : B" — boşdursa default, deyilsə yazılan dəyər (kənar boşluqlar silinir)
  const units = isBlank(single(query.units))
    ? config.weather.defaultUnits
    : String(single(query.units)).trim();
  // Dili kiçik hərfə çeviririk ki, "AZ" də qəbul olunsun
  const lang = isBlank(single(query.lang))
    ? config.weather.defaultLang
    : String(single(query.lang)).trim().toLowerCase();

  // İcazə verilən siyahıda deyilsə — səhv əlavə edirik
  // .includes — massivdə varsa true. ?units=celsius → false → səhv.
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
// (Eyni funksiya həm ?city=, həm də ?q= üçün işlədilir, ona görə sahə adı parametrdir.)
// Qaytarılan: təmizlənmiş ad (məs. "  Baku " → "Baku") və ya səhv olanda null.
// Nümunə:  "B" → səhv (çox qısa),  "Baku" → "Baku"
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
// 2-ci parametr obyektdir: { min, max, fallback } — çağıranda adları ilə yazılır,
// ona görə sıranı qarışdırmaq olmur: parseLimit(v, { min: 1, max: 5, fallback: 5 }, errors)
// Nümunə (min 1, max 50, fallback 10):
//   undefined → 10 (səhv yoxdur)  |  "20" → 20  |  "0", "100", "abc", "2.5" → səhv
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
 *
 * Nəticə (req.validated) nümunələri:
 *   ?city=Baku              → { city: "Baku", units: "metric", lang: "az" }
 *   ?lat=40.4&lon=49.9      → { lat: 40.4, lon: 49.9, units: "metric", lang: "az" }
 * Səhv nümunələri:
 *   (heç nə)                → city: "city və ya lat/lon parametri tələb olunur"
 *   ?lat=40.4               → lon: "lon -180 ilə 180 arasında rəqəm olmalıdır"
 *   ?city=B&lang=de         → iki səhv birdən: city və lang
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
    // Number("40.4") → 40.4 (mətn → rəqəm). Number("abc") → NaN.
    const latNum = isBlank(lat) ? NaN : Number(lat);
    const lonNum = isBlank(lon) ? NaN : Number(lon);

    // Number.isFinite — həqiqi rəqəmdirmi? (NaN və Infinity keçmir)
    // Enlik (lat) -90 (cənub qütbü) ilə 90 (şimal qütbü) arasında olur.
    if (!Number.isFinite(latNum) || latNum < -90 || latNum > 90) {
      errors.push({
        field: "lat",
        message: "lat -90 ilə 90 arasında rəqəm olmalıdır",
      });
    }
    // Uzunluq (lon) -180 ilə 180 arasında olur.
    if (!Number.isFinite(lonNum) || lonNum < -180 || lonNum > 180) {
      errors.push({
        field: "lon",
        message: "lon -180 ilə 180 arasında rəqəm olmalıdır",
      });
    }
    // Səhv olsa belə yazırıq — aşağıda errors doludursa, params onsuz da istifadə olunmur.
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
  // Object.assign(hədəf, mənbə) — mənbədəki sahələri hədəfə köçürür:
  //   params = { city: "Baku" } + { units: "metric", lang: "az" }
  //   → { city: "Baku", units: "metric", lang: "az" }
  Object.assign(params, parseUnitsAndLang(req.query, errors));

  // Ən azı bir səhv varsa — 400 xətası ilə errorHandler-ə göndəririk.
  // details-də bütün səhvlərin siyahısı olur, frontend hansı sahənin səhv olduğunu görür.
  // "return" vacibdir: funksiya burada dayanır. Onsuz aşağıdakı next() də çağırılardı
  // və controller səhv parametrlərlə işə düşərdi.
  if (errors.length)
    return next(ApiError.badRequest("Sorğu parametrləri yanlışdır", errors));

  // Hər şey düzdür — controller req.validated-dən istifadə edəcək
  req.validated = params;
  next();
}

/** Şəhər axtarışı (autocomplete) üçün: ?q=Bak&limit=5&lang=az */
// Nəticə (req.validated): { q: "Bak", limit: 5, lang: "az" }
function validateSearchQuery(req, res, next) {
  const errors = [];
  const q = single(req.query.q);

  // q (axtarış sözü) mütləqdir
  if (isBlank(q)) {
    errors.push({ field: "q", message: "Axtarış sözü (q) tələb olunur" });
  }

  const params = {
    // q boşdursa null (səhv artıq yuxarıda yazılıb), deyilsə uzunluğunu yoxlayırıq.
    q: isBlank(q) ? null : parseCity(q, "q", errors),
    // OpenWeatherMap geocoding maksimum 5 nəticə qaytarır, ona görə limit 1–5
    limit: parseLimit(
      single(req.query.limit),
      { min: 1, max: 5, fallback: 5 },
      errors,
    ),
    // Burada yalnız dil lazımdır (şəhər adını həmin dildə qaytarmaq üçün)
    // .lang — qaytarılan { units, lang } obyektindən yalnız lang götürülür.
    // Qeyd: parseUnitsAndLang units-i də yoxlayır, ona görə ?units=celsius
    // yazılsa, axtarışda units işlənmədiyi halda yenə 400 qaytarılacaq.
    lang: parseUnitsAndLang(req.query, errors).lang,
  };

  if (errors.length)
    return next(ApiError.badRequest("Sorğu parametrləri yanlışdır", errors));

  req.validated = params;
  next();
}

/** Tarixçə siyahısı üçün: ?limit=10 */
// Nəticə (req.validated): { limit: 10 }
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

  // { limit } — qısa yazılış, tam forması: { limit: limit }
  req.validated = { limit };
  next();
}

/** URL-dəki :id düzgün MongoDB ObjectId-dirmi? */
// ObjectId — MongoDB-nin 24 simvollu ID formatı, məs. "65a1b2c3d4e5f6a7b8c9d0e1".
// Yoxlamasaq, "abc" kimi ID ilə sorğu Mongoose-da CastError (500) verərdi.
// req.params.id — URL-dəki :id hissəsi (DELETE /api/history/:id).
// Nümunə (Mongoose 9 ilə yoxlanılıb):
//   "65a1b2c3d4e5f6a7b8c9d0e1" → keçir
//   "abc", "123"               → 400 { code: "INVALID_ID", message: "Yanlış ID formatı" }
// Bu middleware req.validated yazmır — controller req.params.id-ni birbaşa işlədir.
function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new ApiError(400, "Yanlış ID formatı", "INVALID_ID"));
  }
  next();
}

// Router-lər götürür:
//   const { validateWeatherQuery, ... } = require("../middleware/validators");
module.exports = {
  validateWeatherQuery,
  validateSearchQuery,
  validateListQuery,
  validateObjectId,
};
