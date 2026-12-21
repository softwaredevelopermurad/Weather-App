// 📁 frontend/src/components/HistoryList.jsx

// ============================================================
//  AXTARIŞ TARİXÇƏSİ: "Son axtarışlar" və "Populyar" tabları
// ------------------------------------------------------------
//  Props:
//    onSelect(query) — şəhərə klikləyəndə HomePage həmin şəhəri açır
//
//  Məlumat Redux-dakı history slice-ından gəlir (HomePage ilk açılışda fetchHistory çağırır).
//
//  "Hamısını sil" təsdiqi brauzerin window.confirm pəncərəsi ilə yox, səhifənin
//  içində soruşulur: dizayna uyğundur, telefonda rahatdır və səhifəni "dondurmur".
// ============================================================

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { removeSearch, clearAllHistory } from "../redux/slices/historySlice";
import ForecastCard from "./ForecastCard";
import useTranslation from "../hooks/useTranslation";
import { toWeatherQuery } from "../utils/formatters";

// Tab-lar: key — state-dəki siyahının adı, label — tərcümə açarı
const TABS = [
  { key: "recent", label: "recent" },
  { key: "popular", label: "popular" },
];

// Yüklənərkən göstərilən boz sətirlərin enləri (təbii görünsün deyə fərqli)
const SKELETON_WIDTHS = ["62%", "48%", "70%", "54%"];

export default function HistoryList({ onSelect }) {
  const t = useTranslation();
  const dispatch = useDispatch();
  const { recent, popular, status, error } = useSelector((state) => state.history);

  const [tab, setTab] = useState("recent");
  // "Hamısını sil" basılıb, təsdiq gözlənilir?
  const [confirming, setConfirming] = useState(false);

  const items = tab === "recent" ? recent : popular;
  const isEmpty = recent.length === 0 && popular.length === 0;

  // Populyar tabında zolağın eni üçün: ən çox axtarılan = 100%
  const maxCount = Math.max(1, ...popular.map((item) => item.searchCount || 0));

  function handleClearAll() {
    // Təsadüfən silinməsin deyə əvvəlcə soruşuruq (aşağıdakı təsdiq bloku)
    setConfirming(true);
  }

  function confirmClearAll() {
    dispatch(clearAllHistory());
    setConfirming(false);
  }

  return (
    <ForecastCard
      as="aside"
      titleId="history-title"
      title={t("history")}
      className="self-start"
      actions={
        !isEmpty &&
        !confirming && (
          <button
            type="button"
            onClick={handleClearAll}
            className="py-1 text-sm text-muted underline underline-offset-[3px] hover:text-danger"
          >
            {t("clearAll")}
          </button>
        )
      }
    >
      {/* Təsdiq bloku. Esc — ləğv. autoFocus — fokus "Ləğv et"-ə düşür ki,
          Enter təsadüfən hər şeyi silməsin. */}
      {confirming && !isEmpty && (
        <div
          role="alertdialog"
          aria-labelledby="clear-confirm-text"
          className="mb-3 grid gap-3 rounded-xl bg-paper-deep p-4"
          onKeyDown={(event) => event.key === "Escape" && setConfirming(false)}
        >
          <p id="clear-confirm-text" className="text-[0.9375rem] font-medium">
            {t("confirmClear")}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={confirmClearAll}
              className="rounded-full bg-danger px-4 py-1.5 text-sm font-semibold text-white hover:brightness-110"
            >
              {t("clearAll")}
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => setConfirming(false)}
              className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold ring-1 ring-line hover:ring-ink/40"
            >
              {t("cancel")}
            </button>
          </div>
        </div>
      )}

      {/* Tab-lar: seçilmişin altında xətt (aria-pressed: variantı) */}
      <div className="flex gap-5 border-b border-line" role="group" aria-label={t("history")}>
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={tab === item.key}
            onClick={() => setTab(item.key)}
            className="-mb-px border-b-2 border-transparent py-2 text-[0.9375rem] text-muted hover:text-ink aria-pressed:border-ink aria-pressed:font-semibold aria-pressed:text-ink"
          >
            {t(item.label)}
          </button>
        ))}
      </div>

      {/* Siyahı boşdursa — yüklənir və ya hələ axtarış yoxdur */}
      {items.length === 0 ? (
        status === "loading" ? (
          // Yüklənir: boz "skelet" sətirlər
          <div role="status">
            <span className="sr-only">{t("loading")}</span>
            <ul aria-hidden="true" className="motion-safe:animate-pulse">
              {SKELETON_WIDTHS.map((width) => (
                <li key={width} className="border-b border-line py-4">
                  <span className="block h-3.5 rounded bg-paper-deep" style={{ width }} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          // Tarixçə yüklənə bilmədisə "Hələ axtarış yoxdur" yazmırıq (bu doğru olmaz) —
          // aşağıda yalnız xəta mesajı görünür
          status !== "failed" && (
            <div className="py-4">
              <p className="text-[0.9375rem] font-medium">{t("historyEmpty")}</p>
              <p className="mt-0.5 text-sm text-muted">{t("historyEmptyHint")}</p>
            </div>
          )
        )
      ) : (
        <ul>
          {items.map((item) => (
            <li
              key={item._id}
              className="relative flex items-center gap-2 border-b border-line"
            >
              {/* group — içindəki ad düyməyə hover olanda altdan xətt alır (group-hover:) */}
              <button
                type="button"
                onClick={() => onSelect(toWeatherQuery(item))}
                className="group flex min-w-0 flex-1 items-baseline gap-2 py-3 text-left"
              >
                <span className="truncate font-medium group-hover:underline group-hover:underline-offset-[3px]">
                  {item.name}
                </span>
                <span className="text-[0.8125rem] text-muted">{item.country}</span>
              </button>

              {/* Populyar tabında neçə dəfə axtarıldığını göstəririk */}
              {tab === "popular" && (
                <>
                  <span
                    className="text-[0.8125rem] text-muted tabular-nums"
                    title={t("searchCount")}
                  >
                    {item.searchCount}×
                  </span>
                  {/* Sətrin altında nazik zolaq — ən populyara nisbətən nə qədər axtarılıb */}
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-px left-0 h-0.5 rounded-full bg-cold/70"
                    style={{ width: `${((item.searchCount || 0) / maxCount) * 100}%` }}
                  />
                </>
              )}

              <button
                type="button"
                aria-label={`${t("deleteItem")}: ${item.name}`}
                title={t("deleteItem")}
                onClick={() => dispatch(removeSearch(item._id))}
                className="size-8 shrink-0 rounded-full text-xl leading-none text-muted hover:bg-paper-deep hover:text-danger"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p className="mt-3 text-sm text-danger" role="alert">
          {error.code === "NETWORK_ERROR" || error.code === "TIMEOUT"
            ? t("networkError")
            : error.message}
        </p>
      )}
    </ForecastCard>
  );
}