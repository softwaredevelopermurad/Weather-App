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
// ============================================================

// Schema — sənədin quruluşunu (hansı sahələr, hansı tipdə) təsvir edir.
// model  — həmin sxemdən bazada işləyən model (Model.find(), Model.create()...) düzəldir.
const { Schema, model } = require("mongoose");

/**
 * Axtarılan şəhərlər.
 * Eyni şəhər yenidən axtarılanda yeni sənəd yaranmır,
 * searchCount artır və lastSearchedAt yenilənir.
 */
const searchHistorySchema = new Schema(
  {
    // Koordinatlardan düzəlir: "40.38,49.89" — eyni yer iki dəfə yazılmasın deyə
    // unique: true — bazada eyni cityKey ilə iki sənəd ola bilməz (MongoDB unique index yaradır).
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
    searchCount: { type: Number, default: 0, min: 0 },
    // Son dəfə nə vaxt axtarılıb ("son axtarışlar" siyahısı buna görə sıralanır)
    lastSearchedAt: { type: Date, default: Date.now },
  },
  // timestamps: true    → Mongoose avtomatik createdAt və updatedAt sahələri əlavə edir
  // versionKey: false   → hər sənədə əlavə olunan "__v" sahəsini söndürür
  { timestamps: true, versionKey: false },
);

// Index-lər — axtarış və sıralamanı sürətləndirir.
// -1 azalan sıra deməkdir (ən yenisi / ən böyüyü əvvəldə).
// Bu index "son axtarışlar" sorğusu üçündür:
searchHistorySchema.index({ lastSearchedAt: -1 });
// Bu index "ən populyar şəhərlər" sorğusu üçündür:
searchHistorySchema.index({ searchCount: -1, lastSearchedAt: -1 });

// statics — modelin özünə əlavə olunan funksiyalardır: SearchHistory.buildKey(...)
// Koordinatları 2 rəqəmə yuvarlaqlaşdırıb açar düzəldir. 0.01° təxminən 1 km-dir,
// yəni bir-birinə çox yaxın nöqtələr eyni şəhər sayılır.
searchHistorySchema.statics.buildKey = function buildKey(lat, lon) {
  return `${Number(lat).toFixed(2)},${Number(lon).toFixed(2)}`;
};

/**
 * Axtarışı tarixçəyə yazır (yoxdursa yaradır, varsa sayğacı artırır).
 */
searchHistorySchema.statics.recordSearch = function recordSearch(location) {
  // location obyektindən lazım olan sahələri çıxarırıq (destructuring)
  const { name, originalName, country, state, lat, lon } = location;

  // findOneAndUpdate(axtarış, dəyişiklik, seçimlər) — bir əməliyyatla tapıb yeniləyir.
  // "this" burada SearchHistory modelinin özüdür.
  return this.findOneAndUpdate(
    // 1) Axtarış şərti: bu koordinatlı şəhər
    { cityKey: this.buildKey(lat, lon) },
    {
      // 2) $set — bu sahələri yeni dəyərlə yaz (ad dəyişibsə yenilənsin)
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
      $inc: { searchCount: 1 },
    },
    // 3) Seçimlər:
    //   upsert: true              → tapılmasa, yeni sənəd yarat
    //   returnDocument: 'after'   → yenilənmiş (sonrakı) sənədi qaytar
    //   runValidators: true       → sxemdəki yoxlamalar (required, min, max) yeniləmədə də işləsin
    { upsert: true, returnDocument: "after", runValidators: true },
  );
};

// Modeli yaradıb export edirik. 'SearchHistory' adından Mongoose kolleksiya adını
// avtomatik düzəldir: "searchhistories".
module.exports = model("SearchHistory", searchHistorySchema);
