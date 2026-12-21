// 📁 frontend/src/pages/HomePage.jsx

// ============================================================
//  ANA SƏHİFƏ
// ------------------------------------------------------------
//  Yuxarıda "səma" hissəsi: axtarış + hazırkı hava. Rəngi havaya görə dəyişir
//  (açıq səma, yağış, qar, gecə...). Aşağıda: saatlıq və 5 günlük proqnoz + tarixçə.
//
//  İlk açılışda: son axtarılan şəhər (localStorage), yoxdursa Bakı göstərilir.
//
//  Avtomatik yeniləmə (useAutoRefresh):
//    - tab uzun müddət arxa planda qalıb geri açılanda məlumat 10 dəqiqədən köhnədirsə
//    - internet kəsilib geri gələndə (əlaqə xətası idisə)
// ============================================================

import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchWeather,
  refetchWeather,
  clearError,
  loadLastQuery,
} from "../redux/slices/weatherSlice";
import { fetchHistory } from "../redux/slices/historySlice";
import Header from "../components/Header";
import Footer from "../components/Footer";
import SearchBar from "../components/SearchBar";
import CurrentWeather from "../components/CurrentWeather";
import WeatherDetails from "../components/WeatherDetails";
import HourlyForecast from "../components/HourlyForecast";
import ForecastList from "../components/ForecastList";
import HistoryList from "../components/HistoryList";
import Loader from "../components/Loader";
import WeatherSkeleton, { ForecastSkeleton } from "../components/WeatherSkeleton";
import ErrorMessage from "../components/ErrorMessage";
import useTranslation from "../hooks/useTranslation";
import useAutoRefresh from "../hooks/useAutoRefresh";
import { formatTemp } from "../utils/formatters";
import { getSkyThemeName, getSkyStyle, getSkyColor } from "../utils/skyThemes";
import { DEFAULT_CITY, REFRESH_AFTER_MS } from "../utils/constants";

export default function HomePage() {
  const t = useTranslation();
  const dispatch = useDispatch();
  const { data, status, error, lastAttempt, updatedAt } = useSelector((state) => state.weather);
  const isLoading = status === "loading";

  // Səhifə ilk açılanda bir dəfə işləyir ([dispatch] dəyişmir)
  useEffect(() => {
    dispatch(fetchWeather(loadLastQuery() || { city: DEFAULT_CITY }));
    dispatch(fetchHistory());
  }, [dispatch]);

  // SearchBar və HistoryList bu funksiyanı çağırır
  const handleSearch = useCallback(
    (query) => dispatch(fetchWeather(query)),
    [dispatch],
  );

  // "Yenidən cəhd et" — alınmayan sonuncu sorğunu təkrarlayırıq
  function handleRetry() {
    if (lastAttempt) dispatch(fetchWeather(lastAttempt));
  }

  // "Yenilə" düyməsi — ekrandakı şəhəri təzədən gətirir
  const handleRefresh = useCallback(() => dispatch(refetchWeather()), [dispatch]);

  // Avtomatik yeniləmə (yuxarıdakı şərhə bax)
  useAutoRefresh({
    updatedAt,
    maxAge: REFRESH_AFTER_MS,
    onStale: handleRefresh,
    onOnline: () => {
      if (error?.code === "NETWORK_ERROR" || error?.code === "TIMEOUT") handleRetry();
    },
  });

  // Səmanın rəngləri: havaya və gecə/gündüzə görə CSS dəyişənləri (utils/skyThemes.js)
  const skyTheme = data
    ? getSkyThemeName(data.current.condition, data.current.isDay)
    : "clear-day";

  // Bu günün proqnozu (CurrentWeather-də günün ən yüksək / ən aşağı temperaturu üçün)
  const today = data?.daily?.find((day) => day.isToday);

  // Brauzer tabının başlığı: "Bakı 24° — Hava"
  const pageTitle = data
    ? `${data.location.name} ${formatTemp(data.current.temperature, data.units.temperature)} — ${t("appTitle")}`
    : t("appTitle");

  // Ekran oxuyucusu üçün qısa xülasə: yeni şəhər yüklənəndə səsli oxunur
  const announcement =
    data && status === "succeeded"
      ? `${data.location.name}: ${formatTemp(data.current.temperature, data.units.temperature)}, ${data.current.condition.description}`
      : "";

  return (
    // style — --color-weather-* dəyişənlərini dəyişir. İçəridəki bütün
    // bg-weather-top, text-weather-ink kimi siniflər avtomatik yeni rəngi götürür.
    // sky-transition — tema dəyişəndə rənglər yumşaq keçidlə dəyişir (index.css).
    <div className="sky-transition flex min-h-screen flex-col" style={getSkyStyle(skyTheme)}>
      {/* React 19: <title> və <meta> harada yazılsa da, avtomatik <head>-ə köçürülür */}
      <title>{pageTitle}</title>
      {/* Telefon brauzerinin yuxarı paneli səma ilə eyni rəngdə olsun */}
      <meta name="theme-color" content={getSkyColor(skyTheme)} />

      <Header />

      {/* id="main" — başlıqdakı "Əsas məzmuna keç" linki bura aparır */}
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        {/* ---------- Səma: axtarış + hazırkı hava ----------
            bg-linear-to-b from-... to-... — yuxarıdan aşağı gradient */}
        <div className="bg-linear-to-b from-weather-top to-weather-bottom text-weather-ink">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 pt-2 pb-10 sm:pb-12">
            <SearchBar onSearch={handleSearch} />

            {/* Köhnə hava ekrandadır, amma yeni sorğu yüklənir və ya alınmadı.
                min-h-6 — sətrin hündürlüyü sabitdir ki, mesaj çıxanda səhifə aşağı sürüşməsin. */}
            {data && (
              <div className="min-h-6">
                {isLoading ? (
                  <Loader compact />
                ) : (
                  error && (
                    <ErrorMessage
                      error={error}
                      compact
                      onDismiss={() => dispatch(clearError())}
                    />
                  )
                )}
              </div>
            )}

            {data ? (
              // Yeni şəhər yüklənəndə köhnə məlumat solğunlaşır.
              // aria-busy — ekran oxuyucusuna məlumatın yeniləndiyini bildirir.
              <div
                className={`transition-opacity duration-200 ${isLoading ? "opacity-50" : ""}`}
                aria-busy={isLoading}
              >
                <CurrentWeather
                  data={data}
                  today={today}
                  onRefresh={handleRefresh}
                  refreshing={isLoading}
                />
                <WeatherDetails current={data.current} units={data.units} />
              </div>
            ) : error ? (
              // Heç bir məlumat yoxdur və xəta var (məs. backend işləmir)
              <ErrorMessage error={error} onRetry={handleRetry} />
            ) : (
              // İlk yükləmə: spinner əvəzinə səhifənin "skeleti"
              <WeatherSkeleton />
            )}
          </div>
        </div>

        {/* ---------- Aşağı hissə: proqnozlar + tarixçə ----------
            Telefonda 1 sütun, lg: (1024px+) ekranda 2 sütun: proqnoz | tarixçə (18rem).
            minmax(0,1fr) — sütun məzmuna görə genişlənməsin, saatlıq siyahı öz içində sürüşsün. */}
        <div className="flex-1 bg-paper text-ink">
          <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-11 px-5 pt-10 pb-16 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14">
            <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-11">
              {data ? (
                <>
                  <HourlyForecast hours={data.hourly} units={data.units} />
                  <ForecastList
                    days={data.daily}
                    units={data.units}
                    currentTemp={data.current.temperature}
                  />
                </>
              ) : (
                !error && <ForecastSkeleton />
              )}
            </div>
            <HistoryList onSelect={handleSearch} />
          </div>
        </div>
      </main>

      <Footer />

      {/* Görünmür, yalnız ekran oxuyucusu oxuyur */}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}