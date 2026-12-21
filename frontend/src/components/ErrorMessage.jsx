// 📁 frontend/src/components/ErrorMessage.jsx

// ============================================================
//  XƏTA MESAJI
// ------------------------------------------------------------
//  Props:
//    error     — { status, code, message } (axiosInstance.js-in formatı)
//    onRetry   — verilsə, "Yenidən cəhd et" düyməsi göstərilir
//    onDismiss — verilsə, "×" (bağla) düyməsi göstərilir
//    compact   — kiçik variant (köhnə hava ekranda qalanda, axtarışın altında)
//
//  Mesaj yalnız "nə oldu" demir, "nə etmək olar" da deyir (hint):
//  məs. şəhər tapılmayanda — yazılışı yoxlayın və ya ölkə kodu əlavə edin.
// ============================================================

import { useSelector } from "react-redux";
import useTranslation from "../hooks/useTranslation";
import { AlertIcon, CloseIcon, RefreshIcon } from "./Icons";

export default function ErrorMessage({ error, onRetry, onDismiss, compact = false }) {
  const t = useTranslation();
  const lang = useSelector((state) => state.settings.lang);

  if (!error) return null;

  // Backend mesajları Azərbaycan dilindədir. Digər dillərdə tanınan xətaları tərcümə edirik.
  let text = error.message;
  let hint = null;
  if (error.code === "NETWORK_ERROR" || error.code === "TIMEOUT") {
    text = t("networkError");
  } else if (error.code === "CITY_NOT_FOUND") {
    if (lang !== "az") text = t("noResults");
    hint = t("cityNotFoundHint");
  } else if (error.status === 429 && lang !== "az") {
    text = t("rateLimited");
  } else if (error.status >= 500 && lang !== "az") {
    text = t("serverError");
  }

  // ---------- Kiçik variant: bir sətir, ikon + mətn + bağla ----------
  if (compact) {
    return (
      <div role="alert" className="flex max-w-2xl items-start gap-2.5">
        <AlertIcon className="mt-0.5 size-[1.125rem] shrink-0" />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <p className="font-medium text-[0.9375rem]">{text}</p>
          {hint && <p className="text-sm text-weather-soft">{hint}</p>}
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label={t("dismiss")}
            title={t("dismiss")}
            className="-my-1 inline-grid size-7 shrink-0 place-items-center rounded-full text-weather-soft hover:bg-weather-field hover:text-weather-ink"
          >
            <CloseIcon className="size-4" />
          </button>
        )}
      </div>
    );
  }

  // ---------- Böyük variant: ekranda hava yoxdur, yalnız xəta ----------
  return (
    <div role="alert" className="grid justify-items-start gap-4 py-12">
      <AlertIcon className="size-9 text-weather-soft" />
      <div className="grid gap-1.5">
        <p className="max-w-xl font-medium text-xl">{text}</p>
        {hint && <p className="max-w-xl text-weather-soft">{hint}</p>}
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-full bg-weather-ink px-5 py-2.5 font-semibold text-weather-top"
        >
          <RefreshIcon className="size-4" />
          {t("retry")}
        </button>
      )}
    </div>
  );
}