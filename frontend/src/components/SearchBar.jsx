// 📁 frontend/src/components/SearchBar.jsx

// ============================================================
//  AXTARIŞ: şəhər adı + autocomplete + "Mənim yerim"
// ------------------------------------------------------------
//  Props:
//    onSearch(query) — query: { city } və ya { lat, lon }. HomePage fetchWeather-i çağırır.
//
//  Klaviatura: ↓ ↑ — təkliflər arasında gəzmək, Enter — seçmək, Esc — bağlamaq
// ============================================================

import { useId, useRef, useState } from "react";
import { useSelector } from "react-redux";
import useCitySearch from "../hooks/useCitySearch";
import useGeolocation from "../hooks/useGeolocation";
import useClickOutside from "../hooks/useClickOutside";
import useTranslation from "../hooks/useTranslation";
import { toWeatherQuery } from "../utils/formatters";
import { SEARCH_MIN_CHARS } from "../utils/constants";

export default function SearchBar({ onSearch }) {
  const t = useTranslation();
  const lang = useSelector((state) => state.settings.lang);

  const [text, setText] = useState(""); // input-dakı mətn
  const [open, setOpen] = useState(false); // təkliflər siyahısı açıqdır?
  const [activeIndex, setActiveIndex] = useState(-1); // klaviatura ilə seçilmiş təklif

  const { results, loading, ready, error } = useCitySearch(text, lang);
  const { locate, loading: locating, error: geoError } = useGeolocation();

  // Siyahıdan kənara klikləyəndə bağlanır
  const wrapperRef = useRef(null);
  useClickOutside(wrapperRef, () => setOpen(false));

  const inputId = useId();
  const listId = useId();

  // Siyahı nə vaxt görünür: açıqdır, 2+ hərf yazılıb və ya yüklənir, ya da cavab gəlib
  const showPanel =
    open && text.trim().length >= SEARCH_MIN_CHARS && (loading || ready);

  // Axtarışdan sonra input-u təmizləyirik
  function reset() {
    setText("");
    setOpen(false);
    setActiveIndex(-1);
  }

  // Təklifdən şəhər seçildi
  function choose(place) {
    onSearch(toWeatherQuery(place));
    reset();
  }

  // Enter və ya "Axtar" düyməsi
  function handleSubmit(event) {
    event.preventDefault(); // form səhifəni yeniləməsin

    // Klaviatura ilə təklif seçilibsə — onu götürürük
    if (showPanel && activeIndex >= 0 && results[activeIndex]) {
      choose(results[activeIndex]);
      return;
    }

    const city = text.trim();
    if (city.length < SEARCH_MIN_CHARS) return;
    onSearch({ city });
    reset();
  }

  function handleChange(event) {
    setText(event.target.value);
    setOpen(true);
    setActiveIndex(-1); // yeni mətn — yeni nəticələr
  }

  // ↓ ↑ Esc
  function handleKeyDown(event) {
    if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!showPanel || results.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault(); // kursor input-un sonuna qaçmasın
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => (i <= 0 ? results.length - 1 : i - 1));
    }
  }

  // "Mənim yerim": brauzerdən koordinatı alıb axtarırıq
  async function handleLocate() {
    try {
      const coords = await locate();
      onSearch(coords);
      reset();
    } catch {
      // Xəta mesajını useGeolocation özü saxlayır (geoError), aşağıda göstəririk
    }
  }

  // Təklif axtarışında xəta olsa, nə yazaq
  const searchErrorText =
    error?.code === "NETWORK_ERROR" || error?.code === "TIMEOUT"
      ? t("networkError")
      : error?.message;

  return (
    <div className="relative max-w-2xl" ref={wrapperRef}>
      {/* Axtarış sahəsi — yalnız alt xətt. focus-within: içindəki input fokusdadırsa xətt parlaqlaşır */}
      <form
        role="search"
        onSubmit={handleSubmit}
        className="flex items-center gap-1 border-b-2 border-weather-line transition-colors focus-within:border-weather-ink"
      >
        <label htmlFor={inputId} className="sr-only">
          {t("searchPlaceholder")}
        </label>
        <input
          id={inputId}
          type="text"
          value={text}
          placeholder={t("searchPlaceholder")}
          autoComplete="off"
          spellCheck={false}
          maxLength={100}
          onChange={handleChange}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          // Autocomplete üçün ARIA atributları (ekran oxuyucuları üçün)
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-activedescendant={
            activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
          }
          // Fokusu formun alt xətti göstərir, ona görə input-un öz çərçivəsi lazım deyil
          className="min-w-0 flex-1 bg-transparent py-3 text-lg placeholder:text-weather-soft focus-visible:outline-none sm:text-xl"
        />

        <button
          type="submit"
          className="shrink-0 rounded-md px-3 py-2 font-semibold hover:bg-weather-field"
        >
          {t("searchButton")}
        </button>

        <button
          type="button"
          onClick={handleLocate}
          disabled={locating}
          title={t("myLocation")}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-[0.9375rem] text-weather-soft hover:bg-weather-field hover:text-weather-ink disabled:opacity-60"
        >
          <LocateIcon />
          {/* max-sm:sr-only — telefonda yazı gizlənir, yalnız ikon qalır */}
          <span className="max-sm:sr-only">{t("myLocation")}</span>
        </button>
      </form>

      {/* Təkliflər paneli — səmanın üstündə ağ kağız kimi */}
      {showPanel && (
        <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-20 overflow-hidden rounded-[10px] bg-white text-ink shadow-[0_16px_40px_rgb(16_35_63/0.25)]">
          {loading && <p className="px-4 py-3.5 text-muted">{t("loading")}</p>}

          {ready && results.length === 0 && (
            <p className="px-4 py-3.5 text-muted">
              {error ? searchErrorText : t("noResults")}
            </p>
          )}

          {ready && results.length > 0 && (
            <ul id={listId} role="listbox" className="py-1.5">
              {results.map((place, index) => (
                <li
                  key={`${place.lat},${place.lon},${index}`}
                  id={`${listId}-${index}`}
                  role="option"
                  // aria-selected="true" olan təklifin fonu rənglənir (aria-selected: variantı)
                  aria-selected={index === activeIndex}
                  className="flex cursor-pointer items-baseline justify-between gap-4 px-4 py-2.5 aria-selected:bg-paper-deep"
                  // preventDefault — klikləyəndə input fokusu itirməsin
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => choose(place)}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <span className="font-medium">{place.name}</span>
                  <span className="text-right text-sm text-muted">
                    {[place.state, place.country].filter(Boolean).join(", ")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Yer təyini alınmasa — səbəbi */}
      {geoError && (
        <p className="mt-2 text-sm text-weather-soft" role="alert">
          {t(geoError)}
        </p>
      )}
    </div>
  );
}

// Nişangah ikonu ("Mənim yerim" düyməsi üçün). currentColor — mətnin rəngini götürür.
function LocateIcon() {
  return (
    <svg
      className="size-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </svg>
  );
}