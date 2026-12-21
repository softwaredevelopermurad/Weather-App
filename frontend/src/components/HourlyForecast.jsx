// 📁 frontend/src/components/HourlyForecast.jsx

// ============================================================
//  SAATLIQ PROQNOZ: növbəti 24 saat (3 saatdan bir, 8 nöqtə)
// ------------------------------------------------------------
//  Props: hours — data.hourly, units — data.units
//  Telefonda sağa-sola sürüşdürülür.
// ============================================================

import useTranslation from "../hooks/useTranslation";
import { formatTemp } from "../utils/formatters";

export default function HourlyForecast({ hours, units }) {
  const t = useTranslation();

  if (!hours?.length) return null;

  return (
    <section aria-labelledby="hourly-title">
      <h2 id="hourly-title" className="mb-3 font-semibold">
        {t("hourly")}
      </h2>

      {/* <ol> — sıralı siyahı, çünki saatlar ardıcıllıqdır.
          grid-flow-col — elementlər yan-yana düzülür; overflow-x-auto — sığmasa sürüşür;
          divide-x — saatlar arasında nazik şaquli xətt */}
      <ol className="grid snap-x snap-proximity auto-cols-[minmax(4.75rem,1fr)] grid-flow-col divide-x divide-line overflow-x-auto border-t border-line pb-2">
        {hours.map((hour) => (
          <li
            key={hour.dt}
            className="grid snap-start justify-items-center gap-0.5 px-1 pt-3.5 pb-1 text-center"
          >
            <span className="text-[0.8125rem] text-muted tabular-nums">{hour.time}</span>
            <img
              className="-my-1 size-12"
              src={hour.condition.iconUrl}
              alt={hour.condition.description}
              title={hour.condition.description}
              width="48"
              height="48"
            />
            <span className="text-lg font-semibold">
              {formatTemp(hour.temperature, units.temperature)}
            </span>
            {/* Yağıntı ehtimalı 0-dırsa boş qalır (sütunlar bərabər qalsın deyə span var) */}
            <span className="min-h-[1.2em] text-xs font-medium text-rain" title={t("precipitation")}>
              {hour.pop > 0 ? `${hour.pop}%` : ""}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}