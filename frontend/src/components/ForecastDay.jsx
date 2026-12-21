// 📁 frontend/src/components/ForecastDay.jsx

// ============================================================
//  PROQNOZDA BİR GÜN (bir sətir)
// ------------------------------------------------------------
//  | Bazar ertəsi   | ikon | 40% | 12° | ━━━━━━━ | 21° |
//  | Yüngül yağış   |      |     |     |         |     |
//
//  Props:
//    day       — data.daily-dən bir element
//    range     — { min, max } — bütün günlərin şkalası (zolaq üçün)
//    tempLabel — "°C" / "°F" / "K"
// ============================================================

import useTranslation from "../hooks/useTranslation";
import { formatTemp, getBarPosition } from "../utils/formatters";

export default function ForecastDay({ day, range, tempLabel }) {
  const t = useTranslation();

  return (
    // 6 sütunlu grid: ad | ikon | yağıntı % | min | zolaq | max
    // Telefonda sütunlar dar, sm: (640px+) ekranda daha geniş
    <li className="grid grid-cols-[minmax(5.5rem,1.3fr)_2.25rem_2.25rem_2.25rem_minmax(2.5rem,1.5fr)_2.25rem] items-center gap-x-2 border-b border-line py-2 sm:grid-cols-[minmax(7rem,1.3fr)_2.75rem_2.5rem_2.75rem_minmax(4rem,2fr)_2.75rem] sm:gap-x-3">
      <div className="grid min-w-0">
        {/* Bu gündürsə "Bu gün", deyilsə backend-in verdiyi gün adı */}
        <span className="font-semibold">{day.isToday ? t("today") : day.dayName}</span>
        {/* truncate — sığmayan mətn "..." ilə kəsilir */}
        <span className="truncate text-[0.8125rem] text-muted">
          {day.condition.description}
        </span>
      </div>

      <img
        className="size-9 sm:size-11"
        src={day.condition.iconUrl}
        alt={day.condition.description}
        width="44"
        height="44"
      />

      {/* 10%-dən az ehtimalı göstərmirik — əhəmiyyətsizdir və siyahını qarışdırır */}
      <span
        className="text-right text-[0.8125rem] font-medium text-rain tabular-nums"
        title={t("precipitation")}
      >
        {day.pop >= 10 ? `${day.pop}%` : ""}
      </span>

      <span className="text-right text-muted tabular-nums">
        {formatTemp(day.tempMin, tempLabel)}
      </span>

      {/* Zolaq yalnız vizualdır, rəqəmlər onsuz da yanında yazılıb.
          Rəngli hissənin yeri və eni style ilə verilir (getBarPosition hesablayır). */}
      <span className="relative h-1.5 rounded-full bg-line" aria-hidden="true">
        <span
          className="absolute inset-y-0 rounded-full bg-linear-to-r from-cold to-warm"
          style={getBarPosition(day, range)}
        />
      </span>

      <span className="font-semibold tabular-nums">{formatTemp(day.tempMax, tempLabel)}</span>
    </li>
  );
}