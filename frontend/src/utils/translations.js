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
    networkError:
      "Serverə qoşulmaq olmadı. İnterneti yoxlayıb yenidən cəhd edin.",
    rateLimited:
      "Qısa müddətdə çox sorğu göndərildi. Bir dəqiqə gözləyib yenidən cəhd edin.",
    serverError:
      "Hava xidməti hazırda cavab vermir. Bir azdan yenidən cəhd edin.",
    skipToContent: "Əsas məzmuna keç",
    dismiss: "Bağla",
    cancel: "Ləğv et",
    refresh: "Yenilə",
    dataSource: "Məlumat mənbəyi",

    // Başlıq
    units: "Temperatur vahidi",
    language: "Dil",

    // Axtarış
    searchPlaceholder: "Şəhər axtar…",
    searchButton: "Axtar",
    myLocation: "Mənim yerim",
    locating: "Yer təyin edilir…",
    clearSearch: "Axtarışı təmizlə",
    searchShortcut: "Axtarışa keçmək üçün “/” düyməsini basın",
    noResults: "Belə şəhər tapılmadı",
    cityNotFoundHint:
      "Yazılışı yoxlayın və ya ölkə kodunu əlavə edin, məsələn: Paris,FR",
    geoUnsupported: "Brauzeriniz yer təyinini dəstəkləmir",
    geoDenied:
      "Yerinizi təyin etmək olmadı. Brauzerdə icazə verin və ya şəhəri yazın.",

    // Hazırkı hava
    localTime: "yerli vaxtla",
    feelsLike: "Hiss olunur",
    now: "İndi",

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
    hourlyStep: "3 saatdan bir",
    scrollBack: "Əvvəlki saatlar",
    scrollForward: "Növbəti saatlar",
    forecast: "5 günlük proqnoz",
    today: "Bu gün",
    precipitation: "Yağıntı ehtimalı",

    // Tarixçə
    history: "Axtarış tarixçəsi",
    recent: "Son axtarışlar",
    popular: "Populyar",
    historyEmpty: "Hələ axtarış yoxdur",
    historyEmptyHint: "Axtardığınız şəhərlər burada görünəcək.",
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
    networkError:
      "Couldn't connect to the server. Check your connection and try again.",
    rateLimited:
      "Too many requests in a short time. Wait a minute and try again.",
    serverError:
      "The weather service isn't responding right now. Try again in a moment.",
    skipToContent: "Skip to main content",
    dismiss: "Dismiss",
    cancel: "Cancel",
    refresh: "Refresh",
    dataSource: "Data source",

    units: "Temperature unit",
    language: "Language",

    searchPlaceholder: "Search for a city…",
    searchButton: "Search",
    myLocation: "My location",
    locating: "Locating…",
    clearSearch: "Clear search",
    searchShortcut: "Press “/” to jump to search",
    noResults: "No city found",
    cityNotFoundHint:
      "Check the spelling or add a country code, for example: Paris,FR",
    geoUnsupported: "Your browser doesn't support geolocation",
    geoDenied:
      "Couldn't get your location. Allow access in the browser or type a city.",

    localTime: "local time",
    feelsLike: "Feels like",
    now: "Now",

    humidity: "Humidity",
    wind: "Wind",
    pressure: "Pressure",
    visibility: "Visibility",
    clouds: "Cloudiness",
    sunrise: "Sunrise",
    sunset: "Sunset",

    hourly: "Hourly forecast",
    hourlyStep: "Every 3 hours",
    scrollBack: "Earlier hours",
    scrollForward: "Later hours",
    forecast: "5-day forecast",
    today: "Today",
    precipitation: "Chance of precipitation",

    history: "Search history",
    recent: "Recent",
    popular: "Popular",
    historyEmpty: "No searches yet",
    historyEmptyHint: "Cities you search for will appear here.",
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
    networkError:
      "Не удалось подключиться к серверу. Проверьте интернет и попробуйте снова.",
    rateLimited:
      "Слишком много запросов за короткое время. Подождите минуту и попробуйте снова.",
    serverError: "Сервис погоды сейчас не отвечает. Попробуйте чуть позже.",
    skipToContent: "Перейти к основному содержанию",
    dismiss: "Закрыть",
    cancel: "Отмена",
    refresh: "Обновить",
    dataSource: "Источник данных",

    units: "Единицы температуры",
    language: "Язык",

    searchPlaceholder: "Найти город…",
    searchButton: "Найти",
    myLocation: "Моё местоположение",
    locating: "Определяем местоположение…",
    clearSearch: "Очистить поиск",
    searchShortcut: "Нажмите «/», чтобы перейти к поиску",
    noResults: "Город не найден",
    cityNotFoundHint:
      "Проверьте написание или добавьте код страны, например: Paris,FR",
    geoUnsupported: "Ваш браузер не поддерживает геолокацию",
    geoDenied:
      "Не удалось определить местоположение. Разрешите доступ в браузере или введите город.",

    localTime: "местное время",
    feelsLike: "Ощущается как",
    now: "Сейчас",

    humidity: "Влажность",
    wind: "Ветер",
    pressure: "Давление",
    visibility: "Видимость",
    clouds: "Облачность",
    sunrise: "Восход",
    sunset: "Закат",

    hourly: "Почасовой прогноз",
    hourlyStep: "Каждые 3 часа",
    scrollBack: "Предыдущие часы",
    scrollForward: "Следующие часы",
    forecast: "Прогноз на 5 дней",
    today: "Сегодня",
    precipitation: "Вероятность осадков",

    history: "История поиска",
    recent: "Недавние",
    popular: "Популярные",
    historyEmpty: "Пока нет поисков",
    historyEmptyHint: "Здесь появятся города, которые вы ищете.",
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
    networkError:
      "Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.",
    rateLimited:
      "Kısa sürede çok fazla istek gönderildi. Bir dakika bekleyip tekrar deneyin.",
    serverError:
      "Hava durumu servisi şu anda yanıt vermiyor. Birazdan tekrar deneyin.",
    skipToContent: "Ana içeriğe geç",
    dismiss: "Kapat",
    cancel: "İptal",
    refresh: "Yenile",
    dataSource: "Veri kaynağı",

    units: "Sıcaklık birimi",
    language: "Dil",

    searchPlaceholder: "Şehir ara…",
    searchButton: "Ara",
    myLocation: "Konumum",
    locating: "Konum belirleniyor…",
    clearSearch: "Aramayı temizle",
    searchShortcut: "Aramaya geçmek için “/” tuşuna basın",
    noResults: "Şehir bulunamadı",
    cityNotFoundHint:
      "Yazımı kontrol edin veya ülke kodunu ekleyin, örneğin: Paris,FR",
    geoUnsupported: "Tarayıcınız konum belirlemeyi desteklemiyor",
    geoDenied:
      "Konumunuz alınamadı. Tarayıcıda izin verin veya şehir adını yazın.",

    localTime: "yerel saat",
    feelsLike: "Hissedilen",
    now: "Şimdi",

    humidity: "Nem",
    wind: "Rüzgâr",
    pressure: "Basınç",
    visibility: "Görüş mesafesi",
    clouds: "Bulutluluk",
    sunrise: "Gün doğumu",
    sunset: "Gün batımı",

    hourly: "Saatlik tahmin",
    hourlyStep: "3 saatte bir",
    scrollBack: "Önceki saatler",
    scrollForward: "Sonraki saatler",
    forecast: "5 günlük tahmin",
    today: "Bugün",
    precipitation: "Yağış olasılığı",

    history: "Arama geçmişi",
    recent: "Son aramalar",
    popular: "Popüler",
    historyEmpty: "Henüz arama yok",
    historyEmptyHint: "Aradığınız şehirler burada görünecek.",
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
