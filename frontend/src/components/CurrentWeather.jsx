// 📁 frontend/src/components/CurrentWeather.jsx

// ============================================================
//  HAZIRKI HAVA: şəhər, yerli saat, böyük temperatur, hava vəziyyəti
// ------------------------------------------------------------
//  Props:
//    data       — backend cavabı: { location, current, units, ... }
//    today      — 5 günlük proqnozdan bu günün xülasəsi (ən yüksək / ən aşağı üçün)
//    onRefresh  — verilsə, yerli saatın yanında "Yenilə" düyməsi görünür
//    refreshing — yenilənir? (düymənin ikonu fırlanır, düymə bağlanır)
// ============================================================

import useTranslation from "../hooks/useTranslation";
import { formatTemp } from "../utils/formatters";
import { RefreshIcon } from "./Icons";

export default function CurrentWeather({ data, today, onRefresh, refreshing = false }) {
  const t = useTranslation();
  const { location, current, units } = data;
  const tempLabel = units.temperature; // "°C" / "°F" / "K"

  // Günün ən yüksək / ən aşağı temperaturunu proqnozdan götürürük.
  // (current.tempMin/tempMax bu an üçün şəhərin müxtəlif nöqtələrindəki fərqdir, günlük deyil.)
  const high = today?.tempMax ?? current.tempMax;
  const low = today?.tempMin ?? current.tempMin;

  const region = [location.state, location.country].filter(Boolean).join(", ");

  return (
    <section className="pt-4" aria-labelledby="now-place">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        {/* text-[length:clamp(...)] — ekran eninə görə böyüyüb-kiçilən şrift ölçüsü */}
        <h1
          id="now-place"
          className="font-display text-[length:clamp(1.75rem,4vw,2.5rem)] leading-tight font-medium tracking-[-0.02em]"
        >
          {location.name}
        </h1>
        {region && <span className="text-weather-soft">{region}</span>}
      </div>

      <div className="mt-1 flex items-center gap-1.5">
        <p className="text-[0.9375rem] text-weather-soft tabular-nums">
          {current.localTime} {t("localTime")}
        </p>

        {/* Məlumatı əl ilə yeniləmək. -my-1 — düymə sətrin hündürlüyünü artırmasın */}
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label={t("refresh")}
            title={t("refresh")}
            className="-my-1 inline-grid size-8 place-items-center rounded-full text-weather-soft hover:bg-weather-field hover:text-weather-ink disabled:opacity-70"
          >
            <RefreshIcon className={`size-4 ${refreshing ? "motion-safe:animate-spin" : ""}`} />
          </button>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-2 sm:gap-x-12 sm:gap-y-4">
        {/* Səhifənin əsas elementi — nəhəng temperatur rəqəmi */}
        <p className="flex items-start font-display leading-[0.82] font-light">
          <span className="text-[length:clamp(7rem,24vw,15rem)] tracking-[-0.07em]">
            {Math.round(current.temperature)}
          </span>
          <span className="mt-[0.35em] ml-[0.2em] text-[length:clamp(1.5rem,4vw,2.5rem)] font-normal">
            {tempLabel}
          </span>
        </p>

        <div className="grid gap-1 pb-2">
          {current.condition.iconUrl && (
            <img
              // OpenWeatherMap ikonlarının içində boşluq var, mənfi margin ilə düzəldirik
              className="-mt-6 -mb-4 -ml-4 size-24"
              src={current.condition.iconUrl}
              alt="" // təsvir yanında mətnlə yazılıb, ikon təkrar oxunmasın
              width="96"
              height="96"
            />
          )}
          {/* first-letter:uppercase — backend "yüngül yağış" göndərsə də, "Yüngül yağış" görünür */}
          <p className="text-[1.375rem] font-medium first-letter:uppercase">
            {current.condition.description}
          </p>
          <p className="text-weather-soft">
            {t("feelsLike")} {formatTemp(current.feelsLike, tempLabel)}
          </p>
          <p className="flex gap-4 text-weather-soft tabular-nums">
            <span>↑ {formatTemp(high, tempLabel)}</span>
            <span>↓ {formatTemp(low, tempLabel)}</span>
          </p>
        </div>
      </div>
    </section>
  );
}