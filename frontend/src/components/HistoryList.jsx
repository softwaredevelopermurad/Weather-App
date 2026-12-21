// 📁 frontend/src/components/HistoryList.jsx

// ============================================================
//  AXTARIŞ TARİXÇƏSİ: "Son axtarışlar" və "Populyar" tabları
// ------------------------------------------------------------
//  Props:
//    onSelect(query) — şəhərə klikləyəndə HomePage həmin şəhəri açır
//
//  Məlumat Redux-dakı history slice-ından gəlir (HomePage ilk açılışda fetchHistory çağırır).
// ============================================================

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { removeSearch, clearAllHistory } from "../redux/slices/historySlice";
import useTranslation from "../hooks/useTranslation";
import { toWeatherQuery } from "../utils/formatters";

// Tab-lar: key — state-dəki siyahının adı, label — tərcümə açarı
const TABS = [
  { key: "recent", label: "recent" },
  { key: "popular", label: "popular" },
];

export default function HistoryList({ onSelect }) {
  const t = useTranslation();
  const dispatch = useDispatch();
  const { recent, popular, status, error } = useSelector((state) => state.history);

  const [tab, setTab] = useState("recent");
  const items = tab === "recent" ? recent : popular;
  const isEmpty = recent.length === 0 && popular.length === 0;

  function handleClearAll() {
    // window.confirm — brauzerin "Bəli / Xeyr" pəncərəsi. Təsadüfən silinməsin deyə.
    if (window.confirm(t("confirmClear"))) {
      dispatch(clearAllHistory());
    }
  }

  return (
    <aside className="self-start" aria-labelledby="history-title">
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <h2 id="history-title" className="font-semibold">
          {t("history")}
        </h2>
        {!isEmpty && (
          <button
            type="button"
            onClick={handleClearAll}
            className="py-1 text-sm text-muted underline underline-offset-[3px] hover:text-danger"
          >
            {t("clearAll")}
          </button>
        )}
      </div>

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
        <p className="py-3.5 text-[0.9375rem] text-muted">
          {status === "loading" ? t("loading") : t("historyEmpty")}
        </p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item._id} className="flex items-center gap-2 border-b border-line">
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
                <span
                  className="text-[0.8125rem] text-muted tabular-nums"
                  title={t("searchCount")}
                >
                  {item.searchCount}×
                </span>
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
          {error.code === "NETWORK_ERROR" ? t("networkError") : error.message}
        </p>
      )}
    </aside>
  );
}