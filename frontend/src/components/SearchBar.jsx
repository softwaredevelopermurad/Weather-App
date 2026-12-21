// 📁 frontend/src/components/SearchBar.jsx

// ============================================================
//  AXTARIŞ: şəhər adı + autocomplete + "Mənim yerim"
// ------------------------------------------------------------
//  Props:
//    onSearch(query) — query: { city } və ya { lat, lon }. HomePage fetchWeather-i çağırır.
//
//  Klaviatura: ↓ ↑ — təkliflər arasında gəzmək, Enter — seçmək, Esc — bağlamaq
//              (siyahı bağlıdırsa Esc mətni təmizləyir), "/" — səhifənin istənilən
//              yerindən axtarışa keçmək
//
//  Input boş olanda (fokusda) son axtarışlar təklif kimi göstərilir —
//  istifadəçi tez-tez baxdığı şəhəri yazmadan seçə bilir.
// ============================================================

import { useEffect, useId, useRef, useState } from "react";
import { useSelector } from "react-redux";
import useCitySearch from "../hooks/useCitySearch";
import useGeolocation from "../hooks/useGeolocation";
import useClickOutside from "../hooks/useClickOutside";
import useTranslation from "../hooks/useTranslation";
import { toWeatherQuery, splitMatch } from "../utils/formatters";
import { SEARCH_MIN_CHARS, RECENT_IN_SEARCH } from "../utils/constants";
import { ClockIcon, CloseIcon, SearchIcon } from "./Icons";

export default function SearchBar({ onSearch }) {
  const t = useTranslation();
  const lang = useSelector((state) => state.settings.lang);
  // Tarixçədəki son şəhərlər (input boş olanda təklif kimi)
  const recent = useSelector((state) => state.history.recent);

  const [text, setText] = useState(""); // input-dakı mətn
  const [open, setOpen] = useState(false); // təkliflər siyahısı açıqdır?
  const [activeIndex, setActiveIndex] = useState(-1); // klaviatura ilə seçilmiş təklif

  const { results, loading, ready, error } = useCitySearch(text, lang);
  const { locate, loading: locating, error: geoError } = useGeolocation();

  // Siyahıdan kənara klikləyəndə bağlanır
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  useClickOutside(wrapperRef, () => setOpen(false));

  const inputId = useId();
  const listId = useId();

  // "/" düyməsi — səhifənin istənilən yerindən axtarışa keçid (GitHub, YouTube kimi)
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      // İstifadəçi başqa sahəyə yazırsa, "/" adi simvoldur
      if (event.target.closest?.("input, textarea, select, [contenteditable='true']")) return;
      event.preventDefault();
      inputRef.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const query = text.trim();

  // Siyahı nə vaxt görünür: açıqdır, 2+ hərf yazılıb və ya yüklənir, ya da cavab gəlib
  const showResults = open && query.length >= SEARCH_MIN_CHARS && (loading || ready);
  // Input boşdursa — son axtarışları təklif edirik
  const recentOptions = query === "" ? recent.slice(0, RECENT_IN_SEARCH) : [];
  const showRecent = open && recentOptions.length > 0;
  const showPanel = showResults || showRecent;

  // Klaviatura ilə gəzilən siyahı: ya son axtarışlar, ya da axtarış nəticələri
  const options = showRecent ? recentOptions : showResults ? results : [];

  // Toxunma ekranında (telefon) seçimdən sonra klaviaturanı bağlayırıq ki, nəticə görünsün.
  // Kompüterdə fokus input-da qalır (klaviatura istifadəçisi yerini itirməsin).
  function hideMobileKeyboard() {
    if (window.matchMedia("(pointer: coarse)").matches) inputRef.current?.blur();
  }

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
    hideMobileKeyboard();
  }

  // Enter və ya "Axtar" düyməsi
  function handleSubmit(event) {
    event.preventDefault(); // form səhifəni yeniləməsin

    // Klaviatura ilə təklif seçilibsə — onu götürürük
    if (showPanel && activeIndex >= 0 && options[activeIndex]) {
      choose(options[activeIndex]);
      return;
    }

    const city = text.trim();
    if (city.length < SEARCH_MIN_CHARS) {
      // Boş və ya 1 hərf — fokusu input-a qaytarırıq ki, istifadəçi yazmağa davam etsin
      inputRef.current?.focus();
      return;
    }
    onSearch({ city });
    reset();
    hideMobileKeyboard();
  }

  function handleChange(event) {
    setText(event.target.value);
    setOpen(true);
    setActiveIndex(-1); // yeni mətn — yeni nəticələr
  }

  // "×" — mətni silir, fokus input-da qalır (son axtarışlar görünür)
  function handleClear() {
    setText("");
    setActiveIndex(-1);
    setOpen(true);
    inputRef.current?.focus();
  }

  // ↓ ↑ Esc
  function handleKeyDown(event) {
    if (event.key === "Escape") {
      // Siyahı açıqdırsa — bağlayırıq; bağlıdırsa — mətni təmizləyirik
      if (showPanel) {
        setOpen(false);
        setActiveIndex(-1);
      } else if (text) {
        reset();
      }
      return;
    }

    // Siyahı bağlıdırsa, ↓ onu yenidən açır
    if (event.key === "ArrowDown" && !open) {
      event.preventDefault();
      setOpen(true);
      return;
    }

    if (!showPanel || options.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault(); // kursor input-un sonuna qaçmasın
      setActiveIndex((i) => (i + 1) % options.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => (i <= 0 ? options.length - 1 : i - 1));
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
        {/* Lupa ikonu — sahənin axtarış olduğunu dərhal göstərir */}
        <SearchIcon className="size-5 shrink-0 text-weather-soft" />

        <label htmlFor={inputId} className="sr-only">
          {t("searchPlaceholder")}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          inputMode="search"
          enterKeyHint="search"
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
          aria-controls={options.length > 0 ? listId : undefined}
          aria-activedescendant={
            showPanel && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
          }
          // Fokusu formun alt xətti göstərir, ona görə input-un öz çərçivəsi lazım deyil.
          // peer — yanındakı "/" işarəsi input fokusda olanda gizlənsin (peer-focus:)
          className="peer min-w-0 flex-1 bg-transparent py-3 pl-1.5 text-lg placeholder:text-weather-soft focus-visible:outline-none sm:text-xl"
        />

        {/* Mətn varsa — təmizləmə düyməsi; yoxdursa (kompüterdə) — "/" qısayol işarəsi */}
        {text ? (
          <button
            type="button"
            onClick={handleClear}
            aria-label={t("clearSearch")}
            title={t("clearSearch")}
            className="inline-grid size-8 shrink-0 place-items-center rounded-full text-weather-soft hover:bg-weather-field hover:text-weather-ink"
          >
            <CloseIcon className="size-4" />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            title={t("searchShortcut")}
            className="mr-1 hidden h-6 min-w-6 place-items-center rounded-md border border-weather-line px-1.5 font-body text-xs text-weather-soft sm:inline-grid peer-focus:hidden"
          >
            /
          </kbd>
        )}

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
          aria-busy={locating}
          title={t("myLocation")}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-[0.9375rem] text-weather-soft hover:bg-weather-field hover:text-weather-ink disabled:opacity-80"
        >
          {/* Yer təyin edilərkən ikon fırlanan dairə ilə əvəzlənir */}
          {locating ? (
            <span
              aria-hidden="true"
              className="size-5 rounded-full border-2 border-weather-line border-t-weather-ink motion-safe:animate-spin"
            />
          ) : (
            <LocateIcon />
          )}
          {/* max-sm:sr-only — telefonda yazı gizlənir, yalnız ikon qalır */}
          <span className="max-sm:sr-only">{locating ? t("locating") : t("myLocation")}</span>
        </button>
      </form>

      {/* Təkliflər paneli — səmanın üstündə ağ kağız kimi */}
      {showPanel && (
        <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-20 overflow-hidden rounded-[10px] bg-white text-ink shadow-[0_16px_40px_rgb(16_35_63/0.25)]">
          {/* Son axtarışlar göstərilirsə — kiçik başlıq */}
          {showRecent && (
            <p className="px-4 pt-3 pb-1 text-[0.8125rem] font-medium text-muted">
              {t("recent")}
            </p>
          )}

          {showResults && loading && (
            <p className="flex items-center gap-2.5 px-4 py-3.5 text-muted">
              <span
                aria-hidden="true"
                className="size-3.5 rounded-full border-2 border-line border-t-muted motion-safe:animate-spin"
              />
              {t("loading")}
            </p>
          )}

          {showResults && ready && results.length === 0 && (
            <p className="px-4 py-3.5 text-muted">
              {error ? searchErrorText : t("noResults")}
            </p>
          )}

          {options.length > 0 && (
            <ul
              id={listId}
              role="listbox"
              aria-label={showRecent ? t("recent") : t("searchPlaceholder")}
              className="py-1.5"
            >
              {options.map((place, index) => (
                <li
                  key={place._id || `${place.lat},${place.lon},${index}`}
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
                  <span className="flex min-w-0 items-center gap-2.5 font-medium">
                    {showRecent && <ClockIcon className="size-4 shrink-0 self-center text-muted" />}
                    <span className="truncate">
                      {/* Yazılan hissə qalın — istifadəçi nəyin uyğun gəldiyini görür */}
                      {showRecent ? place.name : <Highlight text={place.name} query={query} />}
                    </span>
                  </span>
                  <span className="shrink-0 text-right text-sm text-muted">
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

// Şəhər adında yazılan hissəni qalın göstərir: "Ba" + "kı"
function Highlight({ text, query }) {
  const parts = splitMatch(text, query);
  if (!parts) return text;
  return (
    <>
      {parts.before}
      <mark className="bg-transparent font-bold text-inherit">{parts.match}</mark>
      {parts.after}
    </>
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