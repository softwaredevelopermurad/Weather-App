// 📁 frontend/src/components/Header.jsx

// ============================================================
//  BAŞLIQ: loqo + vahid seçimi + dil seçimi
// ------------------------------------------------------------
//  Rənglər "weather" dəyişənlərindəndir (bg-weather-top, text-weather-ink),
//  ona görə başlıq da havaya görə rəngini dəyişir (utils/skyThemes.js).
//
//  "Əsas məzmuna keç" linki — klaviatura və ekran oxuyucusu istifadəçiləri
//  üçün. Görünmür, yalnız Tab basanda ekranda çıxır və <main id="main">-ə aparır.
// ============================================================

import { Link } from "react-router";
import UnitToggle from "./UnitToggle";
import LangSelect from "./LangSelect";
import { LogoIcon } from "./Icons";
import useTranslation from "../hooks/useTranslation";

export default function Header() {
  const t = useTranslation();

  return (
    <header className="bg-weather-top text-weather-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-ink focus:shadow-lg"
      >
        {t("skipToContent")}
      </a>

      {/* mx-auto max-w-6xl px-5 — məzmunun maksimum eni (72rem) və kənar boşluqları */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:py-5">
        {/* Link — səhifəni yeniləmədən ana səhifəyə keçir (react-router) */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-md font-display text-lg font-medium tracking-tight"
        >
          <LogoIcon className="size-6 shrink-0" />
          {t("appTitle")}
        </Link>

        <div className="flex items-center gap-2">
          <UnitToggle />
          <LangSelect />
        </div>
      </div>
    </header>
  );
}