// 📁 frontend/src/redux/slices/settingsSlice.js

// ============================================================
//  AYARLAR SLICE-I: vahid (°C/°F/K) və dil
// ------------------------------------------------------------
//  Slice — Redux Toolkit-də state-in bir hissəsi + onu dəyişən funksiyalar (reducer-lər).
//  createSlice action-ları da özü yaradır: setUnits("imperial") → { type: "settings/setUnits", payload: "imperial" }
//
//  Ayarlar localStorage-da saxlanılır (store.js yazır), ona görə səhifəni
//  yeniləyəndə istifadəçinin seçimi itmir.
// ============================================================

import { createSlice } from "@reduxjs/toolkit";
import {
  UNITS,
  LANGUAGES,
  DEFAULT_UNITS,
  DEFAULT_LANG,
  STORAGE_KEYS,
} from "../../utils/constants";

// localStorage-dan əvvəlki seçimi oxuyur. Yoxdursa və ya səhvdirsə — default.
function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings));
    // Yalnız icazə verilən dəyərləri qəbul edirik (kimsə əl ilə dəyişə bilər)
    const units = UNITS.some((u) => u.value === saved?.units)
      ? saved.units
      : DEFAULT_UNITS;
    const lang = LANGUAGES.some((l) => l.value === saved?.lang)
      ? saved.lang
      : DEFAULT_LANG;
    return { units, lang };
  } catch {
    // JSON pozulubsa və ya localStorage bağlıdırsa
    return { units: DEFAULT_UNITS, lang: DEFAULT_LANG };
  }
}

const settingsSlice = createSlice({
  name: "settings",
  initialState: loadSettings(),
  reducers: {
    // Redux Toolkit içində Immer var, ona görə state-i "birbaşa dəyişmək" olar —
    // əslində yeni obyekt yaradılır.
    setUnits(state, action) {
      state.units = action.payload;
    },
    setLang(state, action) {
      state.lang = action.payload;
    },
  },
});

export const { setUnits, setLang } = settingsSlice.actions;
export default settingsSlice.reducer;
