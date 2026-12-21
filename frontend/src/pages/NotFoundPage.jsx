// 📁 frontend/src/pages/NotFoundPage.jsx

// ============================================================
//  404 SƏHİFƏSİ — mövcud olmayan ünvan yazılanda (məs. /abc)
// ============================================================

import { Link } from "react-router";
import Header from "../components/Header";
import useTranslation from "../hooks/useTranslation";
import { getSkyStyle } from "../utils/skyThemes";

export default function NotFoundPage() {
  const t = useTranslation();

  return (
    // Bu səhifədə həmişə "buludlu gecə" rəngləri
    <div className="flex min-h-screen flex-col" style={getSkyStyle("clouds-night")}>
      <title>{`404 — ${t("appTitle")}`}</title>
      <Header />

      <main className="flex-1 bg-linear-to-b from-weather-top to-weather-bottom text-weather-ink">
        <div className="mx-auto max-w-6xl px-5 pt-16 pb-24">
          <p className="font-display text-[length:clamp(6rem,20vw,12rem)] leading-[0.85] font-light tracking-[-0.07em]">
            404
          </p>
          <h1 className="mt-6 text-[1.75rem] font-semibold">{t("notFoundTitle")}</h1>
          <p className="mt-2 mb-8 text-weather-soft">{t("notFoundText")}</p>
          <Link
            to="/"
            className="inline-block rounded-full bg-weather-ink px-5 py-2.5 font-semibold text-weather-top"
          >
            {t("backHome")}
          </Link>
        </div>
      </main>
    </div>
  );
}