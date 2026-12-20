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
 */
export function getTempRange(days = []) {
  if (!days.length) return { min: 0, max: 0 };
  return {
    min: Math.min(...days.map((d) => d.tempMin)),
    max: Math.max(...days.map((d) => d.tempMax)),
  };
}

/**
 * Bir günün zolağının yerini faizlə hesablayır.
 * Nəticə: { left: "20%", width: "45%" } — birbaşa style-a yazılır.
 */
export function getBarPosition(day, range) {
  const span = range.max - range.min || 1; // 0-a bölmə olmasın deyə
  const left = ((day.tempMin - range.min) / span) * 100;
  const width = ((day.tempMax - day.tempMin) / span) * 100;
  // Çox qısa zolaq görünməz olmasın deyə minimum 4%
  return { left: `${left}%`, width: `${Math.max(width, 4)}%` };
}