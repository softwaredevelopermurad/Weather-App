// 📁 frontend/src/components/ForecastList.jsx

// ============================================================
//  5 GÜNLÜK PROQNOZ
// ------------------------------------------------------------
//  Props: days — data.daily, units — data.units
//
//  Hər gündə temperatur zolağı var. Bütün zolaqlar EYNİ şkaladadır
//  (5 günün ən soyuğundan ən istisinə qədər), ona görə günləri gözlə müqayisə etmək olur.
// ============================================================

import ForecastDay from "./ForecastDay";
import useTranslation from "../hooks/useTranslation";
import { getTempRange } from "../utils/formatters";

export default function ForecastList({ days, units }) {
  const t = useTranslation();

  if (!days?.length) return null;

  // 5 günün ümumi min / max-ı — zolaqların şkalası
  const range = getTempRange(days);

  return (
    <section aria-labelledby="forecast-title">
      <h2 id="forecast-title" className="mb-3 font-semibold">
        {t("forecast")}
      </h2>

      <ol className="border-t border-line">
        {days.map((day) => (
          <ForecastDay
            key={day.date}
            day={day}
            range={range}
            tempLabel={units.temperature}
          />
        ))}
      </ol>
    </section>
  );
}