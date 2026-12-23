// 📁 frontend/src/utils/constants.js

// ============================================================
//  SABİTLƏR
// ------------------------------------------------------------
//  Backend-dəki config/constants.js ilə uyğun olmalıdır:
//  backend yalnız bu vahidləri və dilləri qəbul edir.
// ============================================================

// Temperatur vahidləri. value — backend-ə gedən dəyər, label — düymədə yazılan
export const UNITS = [
  { value: "metric", label: "°C" },
  { value: "imperial", label: "°F" },
  { value: "standard", label: "K" },
];

// Dillər. Hava təsviri ("Açıq səma") və gün adları backend-dən bu dildə gəlir.
export const LANGUAGES = [
  { value: "az", label: "AZ" },
  { value: "en", label: "EN" },
  { value: "ru", label: "RU" },
  { value: "tr", label: "TR" },
];

// Default dəyərlər (backend-in DEFAULT_UNITS / DEFAULT_LANG ilə eyni)
export const DEFAULT_UNITS = "metric";
export const DEFAULT_LANG = "az";

// İlk açılışda göstərilən şəhər
export const DEFAULT_CITY = "Baku";

// Tarixçə siyahısında neçə şəhər göstərilsin
export const HISTORY_LIMIT = 8;

// Autocomplete: istifadəçi yazmağı dayandırandan neçə ms sonra sorğu getsin
export const SEARCH_DEBOUNCE_MS = 350;
// Autocomplete neçə hərfdən sonra işləsin (backend minimum 2 simvol istəyir)
export const SEARCH_MIN_CHARS = 2;

// Axtarış qutusu boş olanda təklif kimi neçə "son axtarış" göstərilsin
export const RECENT_IN_SEARCH = 5;

// Məlumat nə qədər köhnələndə avtomatik yenilənsin (10 dəqiqə).
// Tab uzun müddət arxa planda qalıb geri qayıdanda köhnə hava göstərilməsin deyə.
export const REFRESH_AFTER_MS = 10 * 60 * 1000;

// localStorage açarları (brauzerdə yadda saxlanan ayarlar)
export const STORAGE_KEYS = {
  settings: "weather:settings", // { units, lang }
  lastQuery: "weather:lastQuery", // son axtarış: { city } və ya { lat, lon }
};
