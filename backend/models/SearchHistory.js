// 📁 backend/models/SearchHistory.js

// ============================================================
//  MODEL: SearchHistory (axtarış tarixçəsi)
// ------------------------------------------------------------
//  MongoDB-də "searchhistories" kolleksiyasına yazılır.
//  Hər sənəd bir şəhərdir. İstifadəçi şəhəri axtardıqca searchCount artır.
//
//  Kim istifadə edir:
//    - controllers/weatherController.js → axtarışı yazır (recordSearch)
//    - controllers/historyController.js → son / populyar şəhərləri qaytarır, silir
//    - scripts/clearCache.js            → --history ilə tarixçəni təmizləyir
//
//  Bazada bir sənəd belə görünür:
//    {
//      "_id": ObjectId("65a1b2c3d4e5f6a7b8c9d0e1"),   ← MongoDB avtomatik verir
//      "cityKey": "40.38,49.89",
//      "name": "Bakı",
//      "originalName": "Baku",
//      "country": "AZ",
//      "state": null,
//      "lat": 40.3777,
//      "lon": 49.892,
//      "searchCount": 7,
//      "lastSearchedAt": ISODate("2026-12-21T15:19:32Z"),
//      "createdAt": ISODate("2026-12-01T10:00:00Z"),  ← timestamps: true
//      "updatedAt": ISODate("2026-12-21T15:19:32Z")   ← timestamps: true
//    }
//
//  Model nədir? Sxemdən (quruluşdan) düzəldilən və kolleksiya ilə işləyən obyekt:
//    SearchHistory.find()         → sənədləri oxu
//    SearchHistory.deleteMany({}) → sil
//    SearchHistory.recordSearch() → bu faylda yazdığımız öz metodumuz
// ============================================================

// Schema — sənədin quruluşunu (hansı sahələr, hansı tipdə) təsvir edir.
// model  — həmin sxemdən bazada işləyən model (Model.find(), Model.create()...) düzəldir.
// { Schema, model } — mongoose paketindən yalnız bu ikisini götürürük (destructuring).
const { Schema, model } = require("mongoose");

/**
 * Axtarılan şəhərlər.
 * Eyni şəhər yenidən axtarılanda yeni sənəd yaranmır,
 * searchCount artır və lastSearchedAt yenilənir.
 *
 * new Schema(sahələr, seçimlər) — 2 parametr:
 *   1) sahələr: { sahəAdı: { type, required, ... } }
 *   2) seçimlər: bütün sxemə aid ayarlar (timestamps, versionKey ...)
 *
 * Sahə ayarları:
 *   type      — tip (String, Number, Date ...). Mongoose dəyəri bu tipə çevirir.
 *   required  — mütləq olmalıdır; yoxdursa yazarkən ValidationError atılır
 *   unique    — bazada təkrarlana bilməz (əslində validator deyil, MongoDB index-idir)
 *   trim      — mətnin əvvəl/sonundakı boşluqları silir ("  Bakı  " → "Bakı")
 *   min / max — rəqəm üçün minimum / maksimum
 *   default   — dəyər verilməyəndə götürülən dəyər
 */
const searchHistorySchema = new Schema(
  {
    // Koordinatlardan düzəlir: "40.38,49.89" — eyni yer iki dəfə yazılmasın deyə
    // unique: true — bazada eyni cityKey ilə iki sənəd ola bilməz (MongoDB unique index yaradır).
    // Bu açarı aşağıdakı buildKey funksiyası düzəldir.
    cityKey: { type: String, required: true, unique: true },
    // Şəhərin seçilmiş dildəki adı, məs. "Bakı". trim — əvvəl/sondakı boşluqları silir.
    name: { type: String, required: true, trim: true },
    // Şəhərin ingiliscə (orijinal) adı, məs. "Baku"
    originalName: { type: String, trim: true },
    // Ölkə kodu, məs. "AZ"
    country: { type: String, trim: true },
    // Ştat / region (ABŞ şəhərləri üçün, məs. "California"). Çox vaxt boş olur.
    state: { type: String, trim: true },
    // Enlik: -90 ilə 90 arası olmalıdır
    lat: { type: Number, required: true, min: -90, max: 90 },
    // Uzunluq: -180 ilə 180 arası olmalıdır
    lon: { type: Number, required: true, min: -180, max: 180 },
    // Neçə dəfə axtarılıb. Yeni sənəd 0 ilə yaranır, recordSearch dərhal +1 edir.
    // (Dəqiq desək: recordSearch-da $inc olduğu üçün Mongoose bu default-u
    //  işlətmir — $inc mövcud olmayan sahəni birbaşa 1 edir. Nəticə eynidir: 1.
    //  default: 0 yalnız new SearchHistory(...) / create(...) ilə yaradılanda işləyir.)
    searchCount: { type: Number, default: 0, min: 0 },
    // Son dəfə nə vaxt axtarılıb ("son axtarışlar" siyahısı buna görə sıralanır)
    // default: Date.now — mötərizəsiz yazılıb: funksiyanın özü verilir və hər yeni
    // sənəd üçün AYRICA çağırılır. Date.now() yazılsaydı, server başlayan anın
    // vaxtı bütün sənədlərə eyni yazılardı.
    lastSearchedAt: { type: Date, default: Date.now },
  },
  // timestamps: true    → Mongoose avtomatik createdAt və updatedAt sahələri əlavə edir
  // versionKey: false   → hər sənədə əlavə olunan "__v" sahəsini söndürür
  //   createdAt — sənəd ilk yarananda yazılır, sonra dəyişmir
  //   updatedAt — hər yeniləmədə avtomatik yenilənir
  //   __v — Mongoose-un daxili versiya sayğacıdır; bu layihədə lazım deyil.
  { timestamps: true, versionKey: false },
);

// Index-lər — axtarış və sıralamanı sürətləndirir.
// -1 azalan sıra deməkdir (ən yenisi / ən böyüyü əvvəldə).
// Index nədir? Kitabın sonundakı "mövzu göstəricisi" kimi: MongoDB bütün sənədləri
// bir-bir yoxlamadan, hazır sıralanmış siyahıdan lazım olanları tez tapır.
// Mongoose index-ləri server başlayanda (model ilk dəfə işlədiləndə) bazada özü yaradır.
// Bu index "son axtarışlar" sorğusu üçündür:
// (historyController: .sort({ lastSearchedAt: -1 }))
searchHistorySchema.index({ lastSearchedAt: -1 });
// Bu index "ən populyar şəhərlər" sorğusu üçündür:
// (historyController: .sort({ searchCount: -1, lastSearchedAt: -1 }))
// İki sahəli ("compound") index: əvvəl searchCount-a, bərabər olanda lastSearchedAt-a görə.
// Sahələrin sırası sorğudakı .sort(...) ilə eyni olmalıdır ki, index işə yarasın.
searchHistorySchema.index({ searchCount: -1, lastSearchedAt: -1 });

// statics — modelin özünə əlavə olunan funksiyalardır: SearchHistory.buildKey(...)
// Koordinatları 2 rəqəmə yuvarlaqlaşdırıb açar düzəldir. 0.01° təxminən 1 km-dir,
// yəni bir-birinə çox yaxın nöqtələr eyni şəhər sayılır.
//
// Nümunə (yoxlanılıb):
//   buildKey(40.3777, 49.892)  → "40.38,49.89"
//   buildKey("40.4", "49.9")   → "40.40,49.90"   (Number() mətni də rəqəmə çevirir)
// .toFixed(2) — rəqəmi vergüldən sonra 2 rəqəmə yuvarlaqlaşdırıb MƏTN qaytarır.
//
// ⚠ Bilmək lazım olanlar:
//   - Eyni şəhər adla (?city=Baku → şəhər mərkəzinin koordinatı) və GPS ilə
//     (?lat=..&lon=.. → istifadəçinin öz koordinatı) axtarılsa, koordinatlar
//     fərqli olduğu üçün tarixçədə iki ayrı "Bakı" qeydi yarana bilər.
//   - Yuvarlaqlaşdırma "ızgara" kimi işləyir: 40.374 → "40.37", 40.375 → "40.38".
//     Yəni bir-birinə 100 m yaxın iki nöqtə də fərqli açar ala bilər.
//
// statics ilə methods fərqi:
//   statics → modelin özündə:      SearchHistory.buildKey(...)
//   methods → hər sənəddə:         const doc = await SearchHistory.findOne(); doc.metod()
// "function" ilə yazılır (arrow function yox), çünki içəridə "this" lazımdır.
searchHistorySchema.statics.buildKey = function buildKey(lat, lon) {
  return `${Number(lat).toFixed(2)},${Number(lon).toFixed(2)}`;
};

/**
 * Axtarışı tarixçəyə yazır (yoxdursa yaradır, varsa sayğacı artırır).
 *
 * İstifadə (weatherController.js → saveToHistory):
 *   SearchHistory.recordSearch({ name: "Bakı", originalName: "Baku", country: "AZ",
 *                                state: null, lat: 40.37, lon: 49.83 })
 * Promise qaytarır (yenilənmiş sənəd). weatherController onu gözləmir, yalnız .catch edir.
 *
 * Bu "upsert" adlanır (update + insert): bir əmrlə "varsa yenilə, yoxdursa yarat".
 * Alternativ — əvvəl findOne, sonra save — 2 sorğudur və eyni anda gələn iki
 * sorğuda iki sənəd yarada bilərdi. findOneAndUpdate isə bunu bir addımda edir.
 */
searchHistorySchema.statics.recordSearch = function recordSearch(location) {
  // location obyektindən lazım olan sahələri çıxarırıq (destructuring)
  // location-da başqa sahələr də var (məs. timezoneOffset) — onlar götürülmür.
  const { name, originalName, country, state, lat, lon } = location;

  // findOneAndUpdate(axtarış, dəyişiklik, seçimlər) — bir əməliyyatla tapıb yeniləyir.
  // "this" burada SearchHistory modelinin özüdür.
  //
  // Mongoose-un MongoDB-yə göndərdiyi əsl əmr (yoxlanılıb, sadələşdirilmiş):
  //   filter: { cityKey: "40.38,49.89" }
  //   update: {
  //     $set:         { name: "Bakı", ..., lastSearchedAt: <indi>, updatedAt: <indi> },
  //     $inc:         { searchCount: 1 },
  //     $setOnInsert: { createdAt: <indi> }     ← yalnız YENİ sənəd yarananda yazılır
  //   }
  // updatedAt və createdAt-ı Mongoose timestamps: true sayəsində özü əlavə edir.
  // Yeni sənəddə cityKey-i MongoDB filter-dən götürüb özü yazır.
  // name-dəki boşluqlar (trim) yeniləmədə də silinir.
  return this.findOneAndUpdate(
    // 1) Axtarış şərti: bu koordinatlı şəhər
    { cityKey: this.buildKey(lat, lon) },
    {
      // 2) $set — bu sahələri yeni dəyərlə yaz (ad dəyişibsə yenilənsin)
      // Məs. əvvəl "Baku" (lang=en) yazılıbsa, indi lang=az ilə "Bakı" olur.
      // Dəyəri undefined olan sahə (məs. state yoxdursa) Mongoose tərəfindən
      // $set-dən çıxarılır, yəni bazadakı köhnə dəyər silinmir.
      $set: {
        name,
        originalName,
        country,
        state,
        lat,
        lon,
        lastSearchedAt: new Date(),
      },
      // $inc — searchCount-u 1 artır
      // $inc bazanın özündə işləyir: eyni anda 2 sorğu gəlsə, hər ikisi sayılır
      // (dəyəri oxuyub +1 edib geri yazsaydıq, biri itə bilərdi).
      $inc: { searchCount: 1 },
    },
    // 3) Seçimlər:
    //   upsert: true              → tapılmasa, yeni sənəd yarat
    //   returnDocument: 'after'   → yenilənmiş (sonrakı) sənədi qaytar
    //   runValidators: true       → sxemdəki yoxlamalar (required, min, max) yeniləmədə də işləsin
    //   (runValidators olmasa, Mongoose yeniləmədə min/max-ı yoxlamazdı.
    //    Məs. lat: 200 göndərilsə, indi ValidationError atılır — yoxlanılıb.)
    { upsert: true, returnDocument: "after", runValidators: true },
  );
};

// Modeli yaradıb export edirik. 'SearchHistory' adından Mongoose kolleksiya adını
// avtomatik düzəldir: "searchhistories".
// (Kiçik hərf + ingilis dilində cəm forması: history → histories.)
// İstifadə: const SearchHistory = require("../models/SearchHistory");
module.exports = model("SearchHistory", searchHistorySchema);
