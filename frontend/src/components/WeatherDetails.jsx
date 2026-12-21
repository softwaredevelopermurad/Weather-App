// 📁 frontend/src/components/WeatherDetails.jsx

// ============================================================
//  ƏTRAFLI MƏLUMAT: rütubət, külək, təzyiq, görünmə, buludluluq, gün çıxır/batır
// ------------------------------------------------------------
//  Props: current — data.current, units — data.units
//  <dl> (description list) — "ad: dəyər" cütləri üçün düzgün HTML elementidir.
// ============================================================

import useTranslation from "../hooks/useTranslation";
import { withUnit } from "../utils/formatters";

export default function WeatherDetails({ current, units }) {
  const t = useTranslation();

  // Hər sətir: { label, value }. Massivdə saxlayırıq ki, JSX-də bir map ilə çəkək.
  const items = [
    { label: t("humidity"), value: withUnit(current.humidity, "%") },
    {
      label: t("wind"),
      value: withUnit(current.wind.speed, ` ${units.windSpeed}`),
      // İstiqamət hərfi: "N", "SE"...
      extra: current.wind.direction,
    },
    { label: t("pressure"), value: withUnit(current.pressure, " hPa") },
    { label: t("visibility"), value: withUnit(current.visibilityKm, " km") },
    { label: t("clouds"), value: withUnit(current.clouds, "%") },
    { label: t("sunrise"), value: current.sunrise ?? "–" },
    { label: t("sunset"), value: current.sunset ?? "–" },
  ];

  return (
    // Telefonda 2 sütun, böyük ekranda sığdığı qədər (hər biri minimum 8.5rem)
    <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-weather-line pt-5 sm:mt-10 sm:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))]">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-[0.8125rem] text-weather-soft">{item.label}</dt>
          <dd className="text-lg font-medium tabular-nums">
            {item.value}
            {item.extra && (
              <span className="ml-1.5 text-sm text-weather-soft">{item.extra}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}