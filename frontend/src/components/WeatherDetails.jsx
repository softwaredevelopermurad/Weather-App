// 📁 frontend/src/components/WeatherDetails.jsx

// ============================================================
//  ƏTRAFLI MƏLUMAT: rütubət, külək, təzyiq, görünmə, buludluluq, gün çıxır/batır
// ------------------------------------------------------------
//  Props: current — data.current, units — data.units
//  <dl> (description list) — "ad: dəyər" cütləri üçün düzgün HTML elementidir.
//
//  Hər göstəricinin kiçik ikonu var — gözlə tez tapmaq üçün.
//  Backend küləyin dərəcəsini (wind.deg) göndərirsə, istiqamət oxu da görünür.
// ============================================================

import useTranslation from "../hooks/useTranslation";
import { withUnit } from "../utils/formatters";
import {
  ArrowIcon,
  CloudIcon,
  DropletIcon,
  EyeIcon,
  GaugeIcon,
  SunriseIcon,
  SunsetIcon,
  WindIcon,
} from "./Icons";

export default function WeatherDetails({ current, units }) {
  const t = useTranslation();
  const wind = current.wind || {};

  // Hər sətir: { label, value }. Massivdə saxlayırıq ki, JSX-də bir map ilə çəkək.
  const items = [
    { label: t("humidity"), icon: DropletIcon, value: withUnit(current.humidity, "%") },
    {
      label: t("wind"),
      icon: WindIcon,
      value: withUnit(wind.speed, ` ${units.windSpeed}`),
      // İstiqamət hərfi: "N", "SE"...
      extra: wind.direction,
      // Meteorologiyada dərəcə küləyin HARADAN əsdiyini göstərir,
      // ox isə HARAYA əsdiyini göstərsin deyə 180° çeviririk.
      rotate: wind.deg != null ? wind.deg + 180 : null,
    },
    { label: t("pressure"), icon: GaugeIcon, value: withUnit(current.pressure, " hPa") },
    { label: t("visibility"), icon: EyeIcon, value: withUnit(current.visibilityKm, " km") },
    { label: t("clouds"), icon: CloudIcon, value: withUnit(current.clouds, "%") },
    { label: t("sunrise"), icon: SunriseIcon, value: current.sunrise ?? "–" },
    { label: t("sunset"), icon: SunsetIcon, value: current.sunset ?? "–" },
  ];

  return (
    // Telefonda 2 sütun, böyük ekranda sığdığı qədər (hər biri minimum 8.5rem)
    <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-weather-line pt-5 sm:mt-10 sm:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))]">
      {items.map(({ label, icon, value, extra, rotate }) => {
        // JSX-də komponent adı böyük hərflə yazılmalıdır
        const Icon = icon;
        return (
          <div key={label}>
            <dt className="flex items-center gap-1.5 text-[0.8125rem] text-weather-soft">
              <Icon className="size-4 shrink-0" />
              {label}
            </dt>
            <dd className="mt-0.5 text-lg font-medium tabular-nums">
              {value}
              {(extra || rotate != null) && (
                <span className="ml-1.5 inline-flex items-center gap-0.5 text-sm text-weather-soft">
                  {rotate != null && (
                    <ArrowIcon
                      className="size-3.5 transition-transform"
                      style={{ transform: `rotate(${rotate}deg)` }}
                    />
                  )}
                  {extra}
                </span>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}