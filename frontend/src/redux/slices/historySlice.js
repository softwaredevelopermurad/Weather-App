// 📁 frontend/src/redux/slices/historySlice.js

// ============================================================
//  TARİXÇƏ SLICE-I: son və populyar şəhərlər
// ------------------------------------------------------------
//  Thunk-lar (backend sorğuları):
//    fetchHistory    → son + populyar siyahını birlikdə gətirir
//    removeSearch    → bir şəhəri silir
//    clearAllHistory → hamısını silir
// ============================================================

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as historyApi from "../../api/historyApi";
import { HISTORY_LIMIT } from "../../utils/constants";

// ---------- Thunk-lar ----------
// createAsyncThunk — asinxron əməliyyat üçün 3 action yaradır:
//   pending (başladı) → fulfilled (uğurlu) və ya rejected (xəta)
// rejectWithValue — xəta obyektimizi (axiosInstance-in formatı) action.payload-a qoyur.

export const fetchHistory = createAsyncThunk(
  "history/fetch",
  async (_, { rejectWithValue }) => {
    try {
      // İki sorğunu paralel göndəririk
      const [recent, popular] = await Promise.all([
        historyApi.getRecent(HISTORY_LIMIT),
        historyApi.getPopular(HISTORY_LIMIT),
      ]);
      return { recent: recent.data, popular: popular.data };
    } catch (err) {
      return rejectWithValue(err);
    }
  },
);

export const removeSearch = createAsyncThunk(
  "history/remove",
  async (id, { rejectWithValue }) => {
    try {
      await historyApi.deleteSearch(id);
      return id; // reducer hansı elementi siyahıdan atacağını bilsin
    } catch (err) {
      return rejectWithValue(err);
    }
  },
);

export const clearAllHistory = createAsyncThunk(
  "history/clearAll",
  async (_, { rejectWithValue }) => {
    try {
      await historyApi.clearHistory();
    } catch (err) {
      return rejectWithValue(err);
    }
  },
);

// ---------- Slice ----------

const initialState = {
  recent: [], // son axtarılanlar
  popular: [], // ən çox axtarılanlar
  status: "idle", // "idle" | "loading" | "succeeded" | "failed"
  error: null,
};

const historySlice = createSlice({
  name: "history",
  initialState,
  reducers: {},
  // extraReducers — thunk-ların action-larına cavab verir
  extraReducers: (builder) => {
    builder
      // Siyahını gətirmək
      .addCase(fetchHistory.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchHistory.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;
        state.recent = action.payload.recent;
        state.popular = action.payload.popular;
      })
      .addCase(fetchHistory.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // Birini silmək: hər iki siyahıdan atırıq
      .addCase(removeSearch.fulfilled, (state, action) => {
        const id = action.payload;
        state.recent = state.recent.filter((item) => item._id !== id);
        state.popular = state.popular.filter((item) => item._id !== id);
        state.error = null;
      })
      .addCase(removeSearch.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Hamısını silmək
      .addCase(clearAllHistory.fulfilled, (state) => {
        state.recent = [];
        state.popular = [];
        state.error = null;
      })
      .addCase(clearAllHistory.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export default historySlice.reducer;
