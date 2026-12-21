// 📁 frontend/src/components/Header.jsx

// ============================================================
//  BAŞLIQ: loqo + vahid seçimi + dil seçimi
// ------------------------------------------------------------
//  Rənglər "weather" dəyişənlərindəndir (bg-weather-top, text-weather-ink),
//  ona görə başlıq da havaya görə rəngini dəyişir (utils/skyThemes.js).
// ============================================================

import { Link } from "react-router";
import UnitToggle from "./UnitToggle";
import LangSelect from "./LangSelect";
import useTranslation from "../hooks/useTranslation";

export default function Header() {
  const t = useTranslation();

  return (
    <header className="bg-weather-top text-weather-ink">
      {/* mx-auto max-w-6xl px-5 — məzmunun maksimum eni (72rem) və kənar boşluqları */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:py-5">
        {/* Link — səhifəni yeniləmədən ana səhifəyə keçir (react-router) */}
        <Link to="/" className="font-display text-lg font-medium tracking-tight">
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