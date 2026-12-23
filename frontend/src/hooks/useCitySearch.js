// 📁 frontend/src/hooks/useCitySearch.js

// ============================================================
//  useCitySearch — şəhər axtarışı (autocomplete)
// ------------------------------------------------------------
//  const { results, loading, error } = useCitySearch(text, lang);
//
//  1) Mətn debounce olunur (hər hərfdə sorğu getmir)
//  2) 2 hərfdən az olsa, sorğu göndərilmir
//  3) Yeni sorğu gedəndə köhnəsi AbortController ilə ləğv olunur,
//     ona görə gec gələn köhnə cavab yeni nəticələrin üstünə yazılmır.
//
//  Bu nəticələr yalnız SearchBar-a lazımdır, ona görə Redux-da yox, burada saxlanılır.
// ============================================================

import { useEffect, useState } from "react";
import axios from "axios";
import { searchCities } from "../api/weatherApi";
import useDebounce from "./useDebounce";
import { SEARCH_DEBOUNCE_MS, SEARCH_MIN_CHARS } from "../utils/constants";

export default function useCitySearch(text, lang) {
  const debounced = useDebounce(text.trim(), SEARCH_DEBOUNCE_MS);
  // Axtarış kifayət qədər uzundurmu?
  const active = debounced.length >= SEARCH_MIN_CHARS;
  // Bu açar nəticənin HANSI sorğuya aid olduğunu göstərir
  const key = `${debounced}|${lang}`;

  // Son gələn cavab: { key, results, error }
  const [response, setResponse] = useState({
    key: "",
    results: [],
    error: null,
  });

  useEffect(() => {
    if (!active) return;

    const controller = new AbortController();

    searchCities({ q: debounced, lang }, controller.signal)
      .then((body) => setResponse({ key, results: body.data, error: null }))
      .catch((err) => {
        // Ləğv edilmiş sorğu xəta deyil — sadəcə nəzərə almırıq
        if (axios.isCancel(err)) return;
        setResponse({ key, results: [], error: err });
      });

    // Mətn dəyişəndə (və ya komponent bağlananda) köhnə sorğunu ləğv edirik
    return () => controller.abort();
  }, [active, debounced, lang, key]);

  // Cavab hazırkı sorğuya aiddirmi? Deyilsə, hələ yüklənir.
  const ready = active && response.key === key;

  return {
    results: ready ? response.results : [],
    error: ready ? response.error : null,
    loading: active && !ready,
    // ready — sorğu bitib (nəticə boş olsa belə) → "Belə şəhər tapılmadı" göstərmək üçün
    ready,
  };
}
