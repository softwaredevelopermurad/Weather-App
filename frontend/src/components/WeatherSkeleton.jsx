// 📁 frontend/src/components/WeatherSkeleton.jsx

// ============================================================
//  YÜKLƏNİR "SKELETİ" (ilk açılışda)
// ------------------------------------------------------------
//  Spinner əvəzinə səhifənin boz eskizini göstəririk: istifadəçi nəyin
//  harada çıxacağını əvvəlcədən görür, məlumat gələndə səhifə "tullanmır".
//
//  WeatherSkeleton  — səma hissəsi (şəhər, böyük temperatur, ətraflı məlumat)
//  ForecastSkeleton — aşağı hissə (saatlıq + 5 günlük proqnoz)
//
//  motion-safe:animate-pulse — yumşaq yanıb-sönmə; istifadəçi sistemdə
//  animasiyanı söndürübsə, sabit qalır.
// ============================================================

import useTranslation from "../hooks/useTranslation";

// Səma üzərində şəffaf ağ blok
function SkyBlock({ className = "" }) {
  return <div className={`rounded-md bg-weather-field ${className}`} />;
}

// Kağız üzərində boz blok
function PaperBlock({ className = "" }) {
  return <div className={`rounded-md bg-paper-deep ${className}`} />;
}

export default function WeatherSkeleton() {
  const t = useTranslation();

  return (
    <div role="status" className="pt-4">
      {/* Ekran oxuyucusu yalnız bunu oxuyur, boz bloklar gizlidir */}
      <span className="sr-only">{t("loading")}</span>

      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <SkyBlock className="h-9 w-52 sm:h-11" />
        <SkyBlock className="mt-2.5 h-4 w-36" />

        <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-4 sm:gap-x-12">
          {/* Böyük temperatur rəqəminin ölçüsü ilə eyni */}
          <SkyBlock className="h-[clamp(5.75rem,19.7vw,12.3rem)] w-[clamp(9rem,32vw,20rem)] rounded-2xl" />
          <div className="grid gap-2.5 pb-2">
            <SkyBlock className="h-6 w-40" />
            <SkyBlock className="h-4 w-28" />
            <SkyBlock className="h-4 w-24" />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-weather-line pt-5 sm:mt-10 sm:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))]">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="grid gap-2">
              <SkyBlock className="h-3 w-16" />
              <SkyBlock className="h-5 w-20" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ForecastSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-10 motion-safe:animate-pulse">
      {/* Saatlıq proqnoz */}
      <div>
        <PaperBlock className="mb-4 h-5 w-40" />
        <div className="grid grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))] gap-3 border-t border-line pt-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="grid justify-items-center gap-2">
              <PaperBlock className="h-3 w-10" />
              <PaperBlock className="size-9 rounded-full" />
              <PaperBlock className="h-4 w-8" />
            </div>
          ))}
        </div>
      </div>

      {/* 5 günlük proqnoz */}
      <div>
        <PaperBlock className="mb-4 h-5 w-44" />
        <div className="border-t border-line">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex items-center gap-4 border-b border-line py-4">
              <PaperBlock className="h-4 w-24" />
              <PaperBlock className="ml-auto h-1.5 w-1/3 rounded-full" />
              <PaperBlock className="h-4 w-8" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}