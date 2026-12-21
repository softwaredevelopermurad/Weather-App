// 📁 frontend/src/components/ForecastList.jsx

// ============================================================
//  5 GÜNLÜK PROQNOZ
// ------------------------------------------------------------
//  Props: days — data.daily, units — data.units,
//         currentTemp — data.current.temperature (bu günün zolağında "indi" nöqtəsi)
//
//  Hər gündə temperatur zolağı var. Bütün zolaqlar EYNİ şkaladadır
//  (5 günün ən soyuğundan ən istisinə qədər), ona görə günləri gözlə müqayisə etmək olur.
// ============================================================

import ForecastCard from "./ForecastCard";
import ForecastDay from "./ForecastDay";
import useTranslation from "../hooks/useTranslation";
import { getTempRange } from "../utils/formatters";

export default function ForecastList({ days, units, currentTemp = null }) {
  const t = useTranslation();

  if (!days?.length) return null;

  // 5 günün ümumi min / max-ı — zolaqların şkalası
  // (hazırkı temperatur da daxil, nöqtə şkaladan kənara çıxmasın deyə)
  const range = getTempRange(days, currentTemp);

  return (
    <ForecastCard titleId="forecast-title" title={t("forecast")}>
      <ol className="border-t border-line">
        {days.map((day) => (
          <ForecastDay
            key={day.date}
            day={day}
            range={range}
            tempLabel={units.temperature}
            currentTemp={day.isToday ? currentTemp : null}
          />
        ))}
      </ol>
    </ForecastCard>
  );
}