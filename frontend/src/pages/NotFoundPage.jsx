// 📁 frontend/src/pages/NotFoundPage.jsx

// ============================================================
//  404 SƏHİFƏSİ — mövcud olmayan ünvan yazılanda (məs. /abc)
// ============================================================

import { Link } from "react-router";
import Header from "../components/Header";
import Footer from "../components/Footer";
import useTranslation from "../hooks/useTranslation";
import { getSkyStyle, getSkyColor } from "../utils/skyThemes";

// Bu səhifədə həmişə "buludlu gecə" rəngləri
const THEME = "clouds-night";

export default function NotFoundPage() {
  const t = useTranslation();

  return (
    <div className="flex min-h-screen flex-col" style={getSkyStyle(THEME)}>
      <title>{`404 — ${t("appTitle")}`}</title>
      <meta name="theme-color" content={getSkyColor(THEME)} />
      <Header />

      <main
        id="main"
        tabIndex={-1}
        className="flex-1 bg-linear-to-b from-weather-top to-weather-bottom text-weather-ink outline-none"
      >
        <div className="mx-auto max-w-6xl px-5 pt-16 pb-24">
          <p className="font-display text-[length:clamp(6rem,20vw,12rem)] leading-[0.85] font-light tracking-[-0.07em]">
            404
          </p>
          <h1 className="mt-6 text-[1.75rem] font-semibold">{t("notFoundTitle")}</h1>
          <p className="mt-2 mb-8 max-w-xl text-weather-soft">{t("notFoundText")}</p>
          <Link
            to="/"
            className="inline-block rounded-full bg-weather-ink px-5 py-2.5 font-semibold text-weather-top"
          >
            {t("backHome")}
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}