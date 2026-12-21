// 📁 frontend/src/utils/translations.js

// ============================================================
//  İNTERFEYS MƏTNLƏRİ (4 dil: az, en, ru, tr)
// ------------------------------------------------------------
//  useTranslation hook-u translate(lang, key) funksiyasını çağırır:
//    translate("en", "searchButton")  →  "Search"
//
//  Açar seçilmiş dildə yoxdursa, default dildən (az) götürülür,
//  orada da yoxdursa, açarın özü qaytarılır (ekranda boş yer qalmasın).
//
//  Qeyd: hava təsviri və gün adları burada deyil, backend-dən gəlir.
// ============================================================

import { DEFAULT_LANG } from "./constants";

export const translations = {
  az: {
    // Ümumi
    appTitle: "Hava",
    loading: "Yüklənir…",
    retry: "Yenidən cəhd et",
    networkError: "Serverə qoşulmaq olmadı. İnterneti yoxlayıb yenidən cəhd edin.",

    // Başlıq
    units: "Temperatur vahidi",
    language: "Dil",

    // Axtarış
    searchPlaceholder: "Şəhər axtar…",
    searchButton: "Axtar",
    myLocation: "Mənim yerim",
    noResults: "Belə şəhər tapılmadı",
    geoUnsupported: "Brauzeriniz yer təyinini dəstəkləmir",
    geoDenied: "Yerinizi təyin etmək olmadı. Brauzerdə icazə verin və ya şəhəri yazın.",

    // Hazırkı hava
    localTime: "yerli vaxtla",
    feelsLike: "Hiss olunur",

    // Ətraflı məlumat
    humidity: "Rütubət",
    wind: "Külək",
    pressure: "Təzyiq",
    visibility: "Görünmə",
    clouds: "Buludluluq",
    sunrise: "Gün çıxır",
    sunset: "Gün batır",

    // Proqnoz
    hourly: "Saatlıq proqnoz",
    forecast: "5 günlük proqnoz",
    today: "Bu gün",
    precipitation: "Yağıntı ehtimalı",

    // Tarixçə
    history: "Axtarış tarixçəsi",
    recent: "Son axtarışlar",
    popular: "Populyar",
    historyEmpty: "Hələ axtarış yoxdur",
    clearAll: "Hamısını sil",
    confirmClear: "Bütün axtarış tarixçəsi silinsin?",
    deleteItem: "Sil",
    searchCount: "Axtarış sayı",

    // 404
    notFoundTitle: "Səhifə tapılmadı",
    notFoundText: "Axtardığınız ünvan mövcud deyil və ya dəyişdirilib.",
    backHome: "Ana səhifəyə qayıt",
  },

  en: {
    appTitle: "Weather",
    loading: "Loading…",
    retry: "Try again",
    networkError: "Couldn't connect to the server. Check your connection and try again.",

    units: "Temperature unit",
    language: "Language",

    searchPlaceholder: "Search for a city…",
    searchButton: "Search",
    myLocation: "My location",
    noResults: "No city found",
    geoUnsupported: "Your browser doesn't support geolocation",
    geoDenied: "Couldn't get your location. Allow access in the browser or type a city.",

    localTime: "local time",
    feelsLike: "Feels like",

    humidity: "Humidity",
    wind: "Wind",
    pressure: "Pressure",
    visibility: "Visibility",
    clouds: "Cloudiness",
    sunrise: "Sunrise",
    sunset: "Sunset",

    hourly: "Hourly forecast",
    forecast: "5-day forecast",
    today: "Today",
    precipitation: "Chance of precipitation",

    history: "Search history",
    recent: "Recent",
    popular: "Popular",
    historyEmpty: "No searches yet",
    clearAll: "Clear all",
    confirmClear: "Clear all search history?",
    deleteItem: "Delete",
    searchCount: "Number of searches",

    notFoundTitle: "Page not found",
    notFoundText: "The page you're looking for doesn't exist or has moved.",
    backHome: "Back to home",
  },

  ru: {
    appTitle: "Погода",
    loading: "Загрузка…",
    retry: "Повторить",
    networkError: "Не удалось подключиться к серверу. Проверьте интернет и попробуйте снова.",

    units: "Единицы температуры",
    language: "Язык",

    searchPlaceholder: "Найти город…",
    searchButton: "Найти",
    myLocation: "Моё местоположение",
    noResults: "Город не найден",
    geoUnsupported: "Ваш браузер не поддерживает геолокацию",
    geoDenied: "Не удалось определить местоположение. Разрешите доступ в браузере или введите город.",

    localTime: "местное время",
    feelsLike: "Ощущается как",

    humidity: "Влажность",
    wind: "Ветер",
    pressure: "Давление",
    visibility: "Видимость",
    clouds: "Облачность",
    sunrise: "Восход",
    sunset: "Закат",

    hourly: "Почасовой прогноз",
    forecast: "Прогноз на 5 дней",
    today: "Сегодня",
    precipitation: "Вероятность осадков",

    history: "История поиска",
    recent: "Недавние",
    popular: "Популярные",
    historyEmpty: "Пока нет поисков",
    clearAll: "Очистить всё",
    confirmClear: "Удалить всю историю поиска?",
    deleteItem: "Удалить",
    searchCount: "Количество поисков",

    notFoundTitle: "Страница не найдена",
    notFoundText: "Такой страницы нет или она была перемещена.",
    backHome: "На главную",
  },

  tr: {
    appTitle: "Hava Durumu",
    loading: "Yükleniyor…",
    retry: "Tekrar dene",
    networkError: "Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.",

    units: "Sıcaklık birimi",
    language: "Dil",

    searchPlaceholder: "Şehir ara…",
    searchButton: "Ara",
    myLocation: "Konumum",
    noResults: "Şehir bulunamadı",
    geoUnsupported: "Tarayıcınız konum belirlemeyi desteklemiyor",
    geoDenied: "Konumunuz alınamadı. Tarayıcıda izin verin veya şehir adını yazın.",

    localTime: "yerel saat",
    feelsLike: "Hissedilen",

    humidity: "Nem",
    wind: "Rüzgâr",
    pressure: "Basınç",
    visibility: "Görüş mesafesi",
    clouds: "Bulutluluk",
    sunrise: "Gün doğumu",
    sunset: "Gün batımı",

    hourly: "Saatlik tahmin",
    forecast: "5 günlük tahmin",
    today: "Bugün",
    precipitation: "Yağış olasılığı",

    history: "Arama geçmişi",
    recent: "Son aramalar",
    popular: "Popüler",
    historyEmpty: "Henüz arama yok",
    clearAll: "Tümünü sil",
    confirmClear: "Tüm arama geçmişi silinsin mi?",
    deleteItem: "Sil",
    searchCount: "Arama sayısı",

    notFoundTitle: "Sayfa bulunamadı",
    notFoundText: "Aradığınız sayfa mevcut değil veya taşınmış.",
    backHome: "Ana sayfaya dön",
  },
};

/**
 * Açarın tərcüməsini qaytarır.
 * ?. və ?? — dil və ya açar yoxdursa xəta atmır, növbəti variantı yoxlayır.
 */
export function translate(lang, key) {
  return translations[lang]?.[key] ?? translations[DEFAULT_LANG]?.[key] ?? key;
}