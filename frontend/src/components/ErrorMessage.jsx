// 📁 frontend/src/components/ErrorMessage.jsx

// ============================================================
//  XƏTA MESAJI
// ------------------------------------------------------------
//  Props:
//    error   — { code, message } (axiosInstance.js-in formatı)
//    onRetry — verilsə, "Yenidən cəhd et" düyməsi göstərilir
//    compact — kiçik variant (köhnə hava ekranda qalanda, axtarışın altında)
// ============================================================

import { useSelector } from "react-redux";
import useTranslation from "../hooks/useTranslation";

export default function ErrorMessage({ error, onRetry, compact = false }) {
  const t = useTranslation();
  const lang = useSelector((state) => state.settings.lang);

  if (!error) return null;

  // Backend mesajları Azərbaycan dilindədir. Digər dillərdə tanınan xətaları tərcümə edirik.
  let text = error.message;
  if (error.code === "NETWORK_ERROR" || error.code === "TIMEOUT") {
    text = t("networkError");
  } else if (error.code === "CITY_NOT_FOUND" && lang !== "az") {
    text = t("noResults");
  }

  return (
    <div role="alert" className={`grid justify-items-start gap-4 ${compact ? "" : "py-12"}`}>
      <p className={`max-w-xl font-medium ${compact ? "text-[0.9375rem]" : "text-xl"}`}>
        {text}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-full bg-weather-ink px-5 py-2.5 font-semibold text-weather-top"
        >
          {t("retry")}
        </button>
      )}
    </div>
  );
}