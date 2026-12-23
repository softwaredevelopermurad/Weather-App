// 📁 frontend/src/hooks/useTranslation.js

// ============================================================
//  useTranslation — interfeys mətnini seçilmiş dildə qaytarır
// ------------------------------------------------------------
//  const t = useTranslation();
//  <button>{t("searchButton")}</button>   →  "Axtar" / "Search" / "Найти" / "Ara"
// ============================================================

import { useCallback } from "react";
import { useSelector } from "react-redux";
import { translate } from "../utils/translations";

export default function useTranslation() {
  // Dil Redux-dadır; dəyişəndə bu hook-u işlədən bütün komponentlər yenidən çəkilir
  const lang = useSelector((state) => state.settings.lang);
  // useCallback — dil dəyişməyibsə, eyni funksiya qaytarılır (lazımsız render olmasın)
  return useCallback((key) => translate(lang, key), [lang]);
}
