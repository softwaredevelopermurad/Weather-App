// 📁 frontend/src/components/ForecastCard.jsx

// ============================================================
//  BÖLMƏ ÇƏRÇİVƏSİ (aşağı hissədəki bloklar üçün)
// ------------------------------------------------------------
//  Saatlıq proqnoz, 5 günlük proqnoz və tarixçə eyni quruluşdadır:
//    | Başlıq   əlavə məlumat              [düymələr] |
//    | ...məzmun...                                  |
//
//  Bu komponent başlıq sətrini bir yerdə saxlayır ki, bütün bölmələrdə
//  şrift, ölçü və boşluqlar eyni olsun (dizayn ardıcıllığı).
//
//  Props:
//    titleId  — başlığın id-si (aria-labelledby üçün)
//    title    — başlıq mətni
//    meta     — başlığın yanında solğun əlavə mətn (məs. "3 saatdan bir")
//    actions  — sağ tərəfdəki düymələr (məs. oxlar, "Hamısını sil")
//    as       — HTML elementi: "section" (default) və ya "aside"
//    children — bölmənin məzmunu
// ============================================================

export default function ForecastCard({
  titleId,
  title,
  meta,
  actions,
  as = "section",
  className = "",
  children,
}) {
  // JSX-də element adı böyük hərflə başlamalıdır, ona görə dəyişənə köçürürük
  const Tag = as;

  return (
    <Tag aria-labelledby={titleId} className={`min-w-0 ${className}`}>
      {/* min-h-8 — düymə olan və olmayan başlıqların hündürlüyü eyni qalsın */}
      <div className="mb-3 flex min-h-8 items-center justify-between gap-4">
        <div className="flex min-w-0 items-baseline gap-3">
          <h2
            id={titleId}
            className="font-display text-[1.0625rem] font-medium tracking-[-0.01em]"
          >
            {title}
          </h2>
          {meta && <span className="truncate text-sm text-muted">{meta}</span>}
        </div>

        {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
      </div>

      {children}
    </Tag>
  );
}