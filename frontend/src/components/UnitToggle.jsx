// 📁 frontend/src/components/UnitToggle.jsx

// ============================================================
//  VAHİD SEÇİMİ: °C | °F | K
// ------------------------------------------------------------
//  Seçim dəyişəndə: 1) Redux-da vahid yenilənir  2) hava yenidən gətirilir
// ============================================================

import { useDispatch, useSelector } from "react-redux";
import { setUnits } from "../redux/slices/settingsSlice";
import { refetchWeather } from "../redux/slices/weatherSlice";
import { UNITS } from "../utils/constants";
import useTranslation from "../hooks/useTranslation";

export default function UnitToggle() {
  const t = useTranslation();
  const dispatch = useDispatch();
  // useSelector — Redux state-dən lazım olan hissəni oxuyur
  const units = useSelector((state) => state.settings.units);

  function handleChange(value) {
    if (value === units) return; // eyni vahid — heç nə etmirik
    dispatch(setUnits(value));
    dispatch(refetchWeather());
  }

  return (
    // role="group" + aria-label — ekran oxuyucusu bu düymələrin nə üçün olduğunu desin
    <div
      className="inline-flex rounded-full border border-weather-line p-0.5"
      role="group"
      aria-label={t("units")}
    >
      {UNITS.map((unit) => (
        <button
          key={unit.value}
          type="button"
          // aria-pressed="true" olan düymə seçilmişdir.
          // Tailwind-in aria-pressed: variantı yalnız həmin düyməyə tətbiq olunur (rənglər tərsinə çevrilir).
          aria-pressed={unit.value === units}
          className="min-w-10 rounded-full px-2.5 py-1 text-sm font-medium text-weather-soft hover:text-weather-ink aria-pressed:bg-weather-ink aria-pressed:text-weather-top"
          onClick={() => handleChange(unit.value)}
        >
          {unit.label}
        </button>
      ))}
    </div>
  );
}