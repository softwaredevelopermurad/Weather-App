// 📁 frontend/src/components/Loader.jsx

// ============================================================
//  YÜKLƏNİR GÖSTƏRİCİSİ
// ------------------------------------------------------------
//  role="status" — ekran oxuyucusu "Yüklənir…" mətnini özü oxuyur.
//  compact — kiçik variant (axtarış qutusunun altında)
// ============================================================

import useTranslation from "../hooks/useTranslation";

export default function Loader({ compact = false }) {
  const t = useTranslation();

  return (
    <div
      role="status"
      className={`flex items-center gap-3 text-weather-soft ${compact ? "text-sm" : "py-16"}`}
    >
      {/* Fırlanan dairə: üst kənarı parlaq, qalanı solğun.
          motion-safe: — istifadəçi sistemdə animasiyanı söndürübsə, fırlanmır */}
      <span
        aria-hidden="true"
        className={`rounded-full border-2 border-weather-line border-t-weather-ink motion-safe:animate-spin ${
          compact ? "size-3.5" : "size-5"
        }`}
      />
      <span>{t("loading")}</span>
    </div>
  );
}