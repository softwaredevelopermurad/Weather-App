// 📁 frontend/src/components/Footer.jsx

// ============================================================
//  ALT HİSSƏ (footer)
// ------------------------------------------------------------
//  1) Məlumat mənbəyi — OpenWeatherMap pulsuz planında mənbəni göstərməyi xahiş edir.
//  2) "/" qısayolu haqqında ipucu (yalnız kompüterdə; telefonda klaviatura yoxdur).
// ============================================================

import useTranslation from "../hooks/useTranslation";

export default function Footer() {
  const t = useTranslation();

  return (
    <footer className="border-t border-line bg-paper text-muted">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-6 text-sm">
        <p>
          {t("dataSource")}:{" "}
          <a
            href="https://openweathermap.org/"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-ink underline underline-offset-[3px] hover:text-rain"
          >
            OpenWeatherMap
          </a>
        </p>
        <p className="hidden sm:block">{t("searchShortcut")}</p>
      </div>
    </footer>
  );
}