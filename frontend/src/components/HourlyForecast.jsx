// 📁 frontend/src/components/HourlyForecast.jsx

// ============================================================
//  SAATLIQ PROQNOZ: növbəti 24 saat (3 saatdan bir, 8 nöqtə)
// ------------------------------------------------------------
//  Props: hours — data.hourly, units — data.units
//  Telefonda sağa-sola sürüşdürülür.
//
//  Siyahı ekrana sığmayanda:
//    - başlığın sağında ‹ › düymələri çıxır (siçanla işləyənlər üçün)
//    - gizli hissə olan kənar solğunlaşır — "davamı var" işarəsi
// ============================================================

import ForecastCard from "./ForecastCard";
import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";
import useTranslation from "../hooks/useTranslation";
import useHorizontalScroll from "../hooks/useHorizontalScroll";
import { formatTemp } from "../utils/formatters";

// Kənarın solğunlaşma maskası: yalnız gizli hissə olan tərəf
function getFadeMask(fadeStart, fadeEnd) {
  const start = fadeStart ? "transparent 0, #000 2.5rem" : "#000 0";
  const end = fadeEnd ? "#000 calc(100% - 2.5rem), transparent 100%" : "#000 100%";
  const mask = `linear-gradient(to right, ${start}, ${end})`;
  return { maskImage: mask, WebkitMaskImage: mask };
}

export default function HourlyForecast({ hours, units }) {
  const t = useTranslation();
  // Hook-lar həmişə şərtdən ƏVVƏL çağırılmalıdır (React qaydası).
  // Açar — ilk saatın vaxtı: yeni şəhər gələndə siyahı əvvələ qayıdır.
  const { ref, canScrollBack, canScrollForward, scroll } = useHorizontalScroll(hours?.[0]?.dt);

  if (!hours?.length) return null;

  const scrollable = canScrollBack || canScrollForward;

  const arrowClass =
    "inline-grid size-8 place-items-center rounded-full text-ink hover:bg-paper-deep disabled:text-line disabled:hover:bg-transparent";

  return (
    <ForecastCard
      titleId="hourly-title"
      title={t("hourly")}
      meta={t("hourlyStep")}
      actions={
        scrollable && (
          <>
            <button
              type="button"
              className={arrowClass}
              onClick={() => scroll(-1)}
              disabled={!canScrollBack}
              aria-label={t("scrollBack")}
              title={t("scrollBack")}
            >
              <ChevronLeftIcon className="size-5" />
            </button>
            <button
              type="button"
              className={arrowClass}
              onClick={() => scroll(1)}
              disabled={!canScrollForward}
              aria-label={t("scrollForward")}
              title={t("scrollForward")}
            >
              <ChevronRightIcon className="size-5" />
            </button>
          </>
        )
      }
    >
      {/* <ol> — sıralı siyahı, çünki saatlar ardıcıllıqdır.
          grid-flow-col — elementlər yan-yana düzülür; overflow-x-auto — sığmasa sürüşür;
          divide-x — saatlar arasında nazik şaquli xətt;
          scrollbar-thin — index.css-dəki nazik, solğun sürüşdürmə zolağı */}
      <ol
        ref={ref}
        style={getFadeMask(canScrollBack, canScrollForward)}
        className="scrollbar-thin grid snap-x snap-proximity auto-cols-[minmax(4.75rem,1fr)] grid-flow-col divide-x divide-line overflow-x-auto border-t border-line pb-2"
      >
        {hours.map((hour) => (
          <li
            key={hour.dt}
            className="grid snap-start justify-items-center gap-0.5 px-1 pt-3.5 pb-1 text-center"
          >
            <span className="text-[0.8125rem] text-muted tabular-nums">{hour.time}</span>
            {hour.condition.iconUrl ? (
              <img
                className="-my-1 size-12"
                src={hour.condition.iconUrl}
                alt={hour.condition.description}
                title={hour.condition.description}
                width="48"
                height="48"
                loading="lazy"
              />
            ) : (
              <span className="size-10" aria-hidden="true" />
            )}
            <span className="text-lg font-semibold tabular-nums">
              {formatTemp(hour.temperature, units.temperature)}
            </span>
            {/* Yağıntı ehtimalı 0-dırsa boş qalır (sütunlar bərabər qalsın deyə span var) */}
            <span className="min-h-[1.2em] text-xs font-medium text-rain" title={t("precipitation")}>
              {hour.pop > 0 ? `${hour.pop}%` : ""}
            </span>
          </li>
        ))}
      </ol>
    </ForecastCard>
  );
}