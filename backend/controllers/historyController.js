// 📁 backend/controllers/historyController.js

// ============================================================
//  TARİXÇƏ CONTROLLER-İ
// ------------------------------------------------------------
//    getRecentSearches → GET    /api/history/recent    (son axtarılanlar)
//    getPopularCities  → GET    /api/history/popular   (ən çox axtarılanlar)
//    deleteSearch      → DELETE /api/history/:id       (birini silir)
//    clearHistory      → DELETE /api/history           (hamısını silir)
//
//  Tarixçəyə yazma isə weatherController.js-dədir (saveToHistory).
//
//  Controller nədir? Route-a gələn sorğunu emal edib cavab qaytaran funksiyadır.
//  Hər controller 2 parametr alır:
//    req — gələn sorğu (URL, parametrlər, validators.js-in yazdığı req.validated ...)
//    res — cavab göndərmək üçün obyekt (res.json(...) → JSON cavab)
//
//  Route-lara təxminən belə qoşulur (routers/historyRouter.js):
//    router.get("/recent",  validateListQuery, getRecentSearches);
//    router.get("/popular", validateListQuery, getPopularCities);
//    router.delete("/:id",  validateObjectId,  deleteSearch);
//    router.delete("/",     clearHistory);
//  Yəni əvvəl validators.js parametrləri yoxlayır, səhv yoxdursa bu funksiyalar işləyir.
//
//  Bütün cavablar eyni formatdadır:
//    uğur:  { success: true,  data: ..., meta: ... }
//    xəta:  { success: false, error: { code, message } }   ← bunu errorHandler.js qaytarır
//
//  Xətalar üçün try/catch yoxdur: Express 5 async funksiyada atılan xətanı
//  (throw) özü tutub errorHandler-ə ötürür.
//
//  ⚠ Qeyd: tarixçə ÜMUMİDİR — sorğularda istifadəçiyə görə filtr yoxdur.
//    Hamı eyni siyahını görür, DELETE /api/history isə hamının tarixçəsini silir.
//    Bu route-lar login tələb etmirsə, istənilən ziyarətçi tarixçəni silə bilər.
// ============================================================

// SearchHistory — Mongoose modeli (models/SearchHistory.js).
// MongoDB-dəki "searchhistories" kolleksiyası ilə işləmək üçündür
// (Mongoose model adını kiçik hərfə çevirib cəm formasına salır):
//   SearchHistory.find(), SearchHistory.findByIdAndDelete(), SearchHistory.deleteMany() ...
const SearchHistory = require("../models/SearchHistory");
// ApiError — layihənin öz xəta sinfi (utils/ApiError.js). Status kodu və xəta kodu
// daşıyır; errorHandler.js onu tanıyıb düzgün formatda cavab qaytarır.
//   ApiError.notFound("mesaj") → 404 xətası
const ApiError = require("../utils/ApiError");

// Cavabda göstəriləcək sahələr (boşluqla ayrılır). _id avtomatik daxildir.
// cityKey, createdAt, updatedAt kimi daxili sahələr frontend-ə göndərilmir.
//
// Bu mətn .select(...)-ə verilir. Sahə adları boşluqla yazılanda Mongoose
// YALNIZ bu sahələri qaytarır (qalanları, o cümlədən __v, cavaba düşmür).
// Bir sahəni çıxarmaq lazım olsa, qarşısına "-" yazılır: .select("-cityKey").
// Bir dəfə yazıb hər yerdə işlədirik ki, 3 funksiyada eyni siyahı olsun.
const PUBLIC_FIELDS =
  "name originalName country state lat lon searchCount lastSearchedAt";

/** GET /api/history/recent?limit=10 — son axtarılan şəhərlər */
// Nümunə cavab:
//   {
//     "success": true,
//     "data": [
//       { "_id": "65a1...", "name": "Bakı", "originalName": "Baku", "country": "AZ",
//         "state": null, "lat": 40.37, "lon": 49.83, "searchCount": 7,
//         "lastSearchedAt": "2026-12-21T14:30:00.000Z" },
//       ...
//     ],
//     "meta": { "count": 10 }
//   }
async function getRecentSearches(req, res) {
  // Mongoose sorğusu zəncir şəklində yazılır:
  // Hər metod sorğuya bir şərt əlavə edib eyni sorğu obyektini qaytarır, ona görə
  // ardınca növbəti metodu yazmaq olur. Sorğu bazaya yalnız "await" anında gedir.
  // .limit(...) — dəyər validateListQuery-dən gəlir: 1–50, yazılmasa 10.
  // .lean() — Mongoose sənədi yox, adi JS obyekti qaytarır: .save() kimi metodlar
  //           olmur, amma daha az yaddaş tutur və daha sürətlidir. Yalnız oxuyub
  //           göndərəcəyimiz üçün bizə kifayətdir.
  const items = await SearchHistory.find() //   bütün sənədlər
    .select(PUBLIC_FIELDS) //                       yalnız bu sahələr
    .sort({ lastSearchedAt: -1 }) //                ən sonuncu əvvəldə
    .limit(req.validated.limit) //                  neçə ədəd (validators.js yoxlayıb)
    .lean(); //                                     sadə JS obyekti kimi (daha sürətli)

  // res.json(...) — obyekti JSON-a çevirib 200 status kodu ilə göndərir.
  // meta.count — neçə nəticə qayıtdı (frontend "boşdur" mesajı üçün işlədə bilər).
  res.json({ success: true, data: items, meta: { count: items.length } });
}

/** GET /api/history/popular?limit=10 — ən çox axtarılan şəhərlər */
// Cavab formatı getRecentSearches ilə eynidir, yalnız sıralama fərqlidir.
async function getPopularCities(req, res) {
  const items = await SearchHistory.find()
    .select(PUBLIC_FIELDS)
    // Əvvəl axtarış sayına görə (çoxdan aza), sayı bərabər olanda son axtarış vaxtına görə
    // -1 = azalan sıra (böyükdən kiçiyə), 1 = artan sıra.
    // Məs.: Bakı (10), Gəncə (5, dünən), Şəki (5, bu gün) → Bakı, Şəki, Gəncə
    // Məsləhət: kolleksiya böyüyəndə bu sıralama üçün modeldə indeks yaratmaq
    // sorğunu sürətləndirir: schema.index({ searchCount: -1, lastSearchedAt: -1 })
    .sort({ searchCount: -1, lastSearchedAt: -1 })
    .limit(req.validated.limit)
    .lean();

  res.json({ success: true, data: items, meta: { count: items.length } });
}

/** DELETE /api/history/:id — bir axtarışı silir */
// :id-nin formatını validateObjectId (validators.js) artıq yoxlayıb.
// req.params.id — URL-dəki :id hissəsi. Məs. DELETE /api/history/65a1b2c3d4e5f6a7b8c9d0e1
//   → req.params.id === "65a1b2c3d4e5f6a7b8c9d0e1"
async function deleteSearch(req, res) {
  // findByIdAndDelete — ID ilə tapıb silir və silinən sənədi qaytarır
  // .select(PUBLIC_FIELDS) — qaytarılan (silinmiş) sənəddə yalnız bu sahələr olsun.
  // Frontend cavaba baxıb hansı şəhərin silindiyini göstərə bilər.
  const deleted = await SearchHistory.findByIdAndDelete(req.params.id)
    .select(PUBLIC_FIELDS)
    .lean();
  // null qayıdıbsa — belə ID-li sənəd yox idi → 404
  // throw → Express 5 xətanı tutur → errorHandler cavab qaytarır:
  //   404 { success: false, error: { code: ..., message: "Bu ID ilə axtarış tapılmadı" } }
  // throw-dan sonrakı sətirlər işləmir, yəni aşağıdakı res.json çağırılmır.
  if (!deleted) throw ApiError.notFound("Bu ID ilə axtarış tapılmadı");

  // Uğurlu cavab: silinmiş sənəd
  res.json({ success: true, data: deleted });
}

/** DELETE /api/history — bütün tarixçəni təmizləyir */
// ⚠ Geri qaytarmaq mümkün deyil — silinən sənədlər bazadan tamamilə gedir.
async function clearHistory(req, res) {
  // deleteMany({}) — boş şərt hamısına uyğun gəlir, yəni bütün sənədləri silir.
  // deletedCount — neçə sənəd silindi
  // { deletedCount } = ... — "destructuring": nəticə obyektindən yalnız bu sahəni götürürük.
  // Nümunə cavab: { "success": true, "data": { "deletedCount": 12 } }
  const { deletedCount } = await SearchHistory.deleteMany({});
  res.json({ success: true, data: { deletedCount } });
}

// 4 funksiyanı export edirik ki, routers/historyRouter.js götürə bilsin:
//   const { getRecentSearches, ... } = require("../controllers/historyController");
module.exports = {
  getRecentSearches,
  getPopularCities,
  deleteSearch,
  clearHistory,
};
