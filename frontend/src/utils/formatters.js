// 📁 frontend/src/utils/formatters.js

// ============================================================
//  KÖMƏKÇİ FUNKSİYALAR
// ------------------------------------------------------------
//  Backend məlumatı artıq səliqəli göndərir (yerli saat, gün adı, ikon linki).
//  Burada yalnız göstərmə üçün kiçik çevirmələr var.
// ============================================================

// Temperaturu tam ədədə yuvarlaqlaşdırıb "°" işarəsi əlavə edir: 23.6 → "24°"
// tempLabel — backend cavabındakı data.units.temperature ("°C", "°F" və ya "K").
// Kelvin-də "°" yazılmır (273 K düzgündür, 273°K yox).
// Vahidi Redux-dan yox, cavabın özündən götürürük: istifadəçi °F seçəndə yeni cavab
// gələnə qədər ekrandakı köhnə rəqəmlər səhv işarə ilə göstərilməsin.
export function formatTemp(value, tempLabel = "°C") {
  if (value == null) return "–";
  const rounded = Math.round(value);
  return tempLabel === "K" ? `${rounded}` : `${rounded}°`;
}

// Dəyər yoxdursa "–", varsa vahidlə: withUnit(65, "%") → "65%", withUnit(5, " km") → "5 km"
export function withUnit(value, unit) {
  return value == null ? "–" : `${value}${unit}`;
}

// Məkan adı: "Bakı, AZ" və ya "Springfield, Illinois, US"
export function formatPlace({ name, state, country } = {}) {
  return [name, state, country].filter(Boolean).join(", ");
}

/**
 * Tarixçə və ya autocomplete elementindən backend sorğusu düzəldir.
 *
 * Niyə birbaşa lat/lon göndərmirik? Koordinatla sorğu gələndə backend şəhər adını
 * hava API-sindən götürür və bəzən rayon adı qaytarır ("Bakı" əvəzinə "Yasamal").
 * "Baku,AZ" kimi ad göndərəndə isə backend geocoding edir və adı seçilmiş dildə verir.
 *
 * Ştatı olan yerlərdə (məs. ABŞ-da 30 dənə "Springfield" var) ad kifayət etmir,
 * ona görə orada koordinat göndəririk.
 */
export function toWeatherQuery(place) {
  if (place.state || !place.country) {
    return { lat: place.lat, lon: place.lon };
  }
  return { city: `${place.originalName || place.name},${place.country}` };
}

/**
 * 5 günlük proqnozda temperatur zolağı üçün.
 * Bütün günlərin ən aşağı və ən yüksək temperaturunu tapır ki,
 * hər günün zolağı eyni şkalada çəkilsin.
 *
 * extra — (istəyə bağlı) şkalaya daxil edilməli əlavə dəyər, məs. hazırkı temperatur.
 * Hazırkı temperatur bu günün proqnozundan kənara çıxa bilər, onda nöqtə zolaqdan
 * kənara düşməsin deyə şkalanı genişləndiririk.
 */
export function getTempRange(days = [], extra) {
  if (!days.length) return { min: 0, max: 0 };
  const mins = days.map((d) => d.tempMin);
  const maxs = days.map((d) => d.tempMax);
  if (extra != null) {
    mins.push(extra);
    maxs.push(extra);
  }
  return {
    min: Math.min(...mins),
    max: Math.max(...maxs),
  };
}

/**
 * Bir günün zolağının yerini faizlə hesablayır.
 * Nəticə: { left: "20%", width: "45%", backgroundSize, backgroundPosition } — birbaşa style-a yazılır.
 *
 * Rəng keçidi (soyuq → isti) bütün şkalaya uzadılır, zolaq isə onun yalnız öz hissəsini
 * göstərir. Beləliklə rəng temperaturu bildirir: soyuq gün mavi, isti gün narıncı görünür
 * (hər zolaq ayrıca mavi → narıncı olmur).
 */
export function getBarPosition(day, range) {
  const span = range.max - range.min || 1; // 0-a bölmə olmasın deyə
  // Çox qısa zolaq görünməz olmasın deyə minimum 4%
  const width = Math.max(((day.tempMax - day.tempMin) / span) * 100, 4);
  // Minimum en zolağı şkaladan kənara çıxarmasın
  const left = Math.min(((day.tempMin - range.min) / span) * 100, 100 - width);

  // Gradient-in eni bütün şkala qədərdir (zolağın eninə nisbətən)
  const backgroundSize = `${(100 / width) * 100}% 100%`;
  // background-position faizi: ofset / (şəkil eni − zolaq eni)
  const backgroundPosition =
    width >= 100 ? "0 0" : `${(left / (100 - width)) * 100}% 0`;

  return {
    left: `${left}%`,
    width: `${width}%`,
    backgroundSize,
    backgroundPosition,
  };
}

/**
 * Şkalada bir nöqtənin yeri (məs. bu günün zolağında "indi" nöqtəsi).
 * Nəticə: { left: "37%" }
 */
export function getMarkerPosition(value, range) {
  const span = range.max - range.min || 1;
  const percent = ((value - range.min) / span) * 100;
  return { left: `${Math.min(100, Math.max(0, percent))}%` };
}

/**
 * Autocomplete-də yazılan hissəni seçmək üçün adı 3 hissəyə bölür:
 *   splitMatch("Bakı", "ba") → { before: "", match: "Ba", after: "kı" }
 * Uyğunluq yoxdursa null qaytarır.
 *
 * Bəzi hərflər kiçildiləndə uzunluğu dəyişir (məs. "İ" → "i̇"). Belə halda
 * indekslər sürüşər, ona görə seçməkdən imtina edirik (null).
 */
export function splitMatch(text = "", query = "") {
  const q = query.trim();
  if (!q) return null;
  const lowerText = text.toLocaleLowerCase();
  const lowerQuery = q.toLocaleLowerCase();
  if (lowerText.length !== text.length || lowerQuery.length !== q.length)
    return null;

  const index = lowerText.indexOf(lowerQuery);
  if (index === -1) return null;
  return {
    before: text.slice(0, index),
    match: text.slice(index, index + q.length),
    after: text.slice(index + q.length),
  };
}
