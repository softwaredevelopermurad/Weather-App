// 📁 frontend/src/redux/slices/weatherSlice.js

// ============================================================
//  HAVA SLICE-I
// ------------------------------------------------------------
//  fetchWeather(query)  → GET /api/weather (query: { city } və ya { lat, lon })
//  refetchWeather()     → son sorğunu yeni vahid/dil ilə təkrarlayır
//  clearError()         → ekrandakı xəta mesajını bağlayır ("×" düyməsi)
//
//  state.data backend-in cavabıdır:
//    { location, current, daily (5 gün), hourly (24 saat), units }
// ============================================================

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as weatherApi from "../../api/weatherApi";
import { fetchHistory } from "./historySlice";
import { STORAGE_KEYS } from "../../utils/constants";

// Son uğurlu sorğunu localStorage-a yazır (növbəti açılışda həmin şəhər göstərilsin)
function saveLastQuery(query) {
  try {
    localStorage.setItem(STORAGE_KEYS.lastQuery, JSON.stringify(query));
  } catch {
    // localStorage bağlıdırsa — vacib deyil, sadəcə keçirik
  }
}

// HomePage ilk açılanda çağırır
export function loadLastQuery() {
  try {
    const query = JSON.parse(localStorage.getItem(STORAGE_KEYS.lastQuery));
    if (query?.city || (query?.lat != null && query?.lon != null)) return query;
  } catch {
    // pozulmuş JSON
  }
  return null;
}

// ---------- Thunk-lar ----------

export const fetchWeather = createAsyncThunk(
  "weather/fetch",
  // query — komponentdən gələn arqument: { city: "Baku" } və ya { lat, lon }
  // getState — bütün Redux state-i oxumaq üçün (vahid və dili settings-dən götürürük)
  async (query, { getState, dispatch, rejectWithValue }) => {
    const { units, lang } = getState().settings;
    try {
      const body = await weatherApi.getWeather({ ...query, units, lang });
      saveLastQuery(query);

      // Backend tarixçəyə yazmanı arxa planda edir (cavabı gözlətmir).
      // Ona görə tarixçəni dərhal yox, bir az sonra yeniləyirik ki, yeni şəhər görünsün.
      setTimeout(() => dispatch(fetchHistory()), 700);

      return {
        data: body.data,
        cached: Boolean(body.meta?.cached),
        query,
        // Nə vaxt gətirildi — avtomatik yeniləmə üçün (useAutoRefresh).
        // Vaxtı reducer-də yox, burada götürürük: reducer "təmiz" funksiya olmalıdır.
        fetchedAt: Date.now(),
      };
    } catch (err) {
      return rejectWithValue(err);
    }
  },
);

// Vahid və ya dil dəyişəndə çağırılır: eyni şəhəri yeni ayarlarla gətirir.
// Bu adi "thunk"-dır: (dispatch, getState) qəbul edən funksiya.
export const refetchWeather = () => (dispatch, getState) => {
  const query = getState().weather.query;
  if (query) dispatch(fetchWeather(query));
};

// ---------- Slice ----------

const initialState = {
  data: null, // backend-dən gələn hava məlumatı
  query: null, // ekranda olan məlumatın sorğusu
  lastAttempt: null, // son cəhd edilən sorğu ("Yenidən cəhd et" düyməsi üçün)
  status: "idle", // "idle" | "loading" | "succeeded" | "failed"
  error: null, // { status, code, message, details }
  cached: false, // cavab backend-in cache-indən gəlibmi
  updatedAt: null, // ekrandakı məlumat nə vaxt gətirilib (ms, Date.now())
  currentRequestId: null,
};

const weatherSlice = createSlice({
  name: "weather",
  initialState,
  reducers: {
    // İstifadəçi xəta mesajını "×" ilə bağlayanda
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWeather.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.lastAttempt = action.meta.arg;
        // Hər sorğunun öz ID-si olur. İstifadəçi tez-tez axtarsa, köhnə sorğunun
        // gec gələn cavabı yenisinin üstünə yazılmasın deyə ID-ni yadda saxlayırıq.
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(fetchWeather.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.currentRequestId) return; // köhnə cavab
        state.status = "succeeded";
        state.data = action.payload.data;
        state.query = action.payload.query;
        state.cached = action.payload.cached;
        state.updatedAt = action.payload.fetchedAt;
      })
      .addCase(fetchWeather.rejected, (state, action) => {
        if (action.meta.requestId !== state.currentRequestId) return;
        state.status = "failed";
        // Köhnə data silinmir: şəhər tapılmasa, əvvəlki şəhər ekranda qalır
        state.error = action.payload || {
          code: "ERROR",
          message: action.error.message,
        };
      });
  },
});

export const { clearError } = weatherSlice.actions;
export default weatherSlice.reducer;
