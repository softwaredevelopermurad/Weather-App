// 📁 frontend/src/components/LangSelect.jsx

// ============================================================
//  DİL SEÇİMİ: AZ | EN | RU | TR
// ------------------------------------------------------------
//  Dil dəyişəndə həm interfeys mətnləri (translations.js), həm də
//  backend-dən gələn hava təsviri və gün adları yeni dildə olur.
// ============================================================

import { useId } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setLang } from "../redux/slices/settingsSlice";
import { refetchWeather } from "../redux/slices/weatherSlice";
import { LANGUAGES } from "../utils/constants";
import useTranslation from "../hooks/useTranslation";

export default function LangSelect() {
  const t = useTranslation();
  const dispatch = useDispatch();
  const lang = useSelector((state) => state.settings.lang);
  // useId — label və select-i bağlamaq üçün unikal id yaradır
  const id = useId();

  function handleChange(event) {
    dispatch(setLang(event.target.value));
    dispatch(refetchWeather());
  }

  return (
    <div className="relative">
      {/* sr-only — ekranda görünmür, amma ekran oxuyucusu oxuyur */}
      <label htmlFor={id} className="sr-only">
        {t("language")}
      </label>

      <select
        id={id}
        value={lang}
        onChange={handleChange}
        // appearance-none — brauzerin öz oxunu gizlədir, aşağıda öz ikonumuzu qoyuruq.
        // [&_option]:... — açılan siyahıdakı <option>-lar ağ fonda tünd yazılsın
        className="cursor-pointer appearance-none rounded-full border border-weather-line bg-transparent py-1.5 pr-7 pl-3 text-sm font-medium [&_option]:bg-white [&_option]:text-ink"
      >
        {LANGUAGES.map((language) => (
          <option key={language.value} value={language.value}>
            {language.label}
          </option>
        ))}
      </select>

      {/* Aşağı ox. pointer-events-none — klik ikonun "içindən" select-ə keçsin */}
      <svg
        className="pointer-events-none absolute top-1/2 right-2.5 size-3 -translate-y-1/2"
        viewBox="0 0 12 12"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M2 4h8L6 9z" />
      </svg>
    </div>
  );
}