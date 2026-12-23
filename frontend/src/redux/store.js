// 📁 frontend/src/redux/store.js

// ============================================================
//  REDUX STORE
// ------------------------------------------------------------
//  Bütün slice-ları bir yerə yığır. main.jsx-də <Provider store={store}> ilə
//  bütün tətbiqə verilir, komponentlər useSelector / useDispatch ilə istifadə edir.
//
//  State-in forması:
//    state.weather  → hava məlumatı (weatherSlice.js)
//    state.history  → axtarış tarixçəsi (historySlice.js)
//    state.settings → vahid və dil (settingsSlice.js)
// ============================================================

import { configureStore } from "@reduxjs/toolkit";
import weatherReducer from "./slices/weatherSlice";
import historyReducer from "./slices/historySlice";
import settingsReducer from "./slices/settingsSlice";
import { STORAGE_KEYS } from "../utils/constants";

export const store = configureStore({
  reducer: {
    weather: weatherReducer,
    history: historyReducer,
    settings: settingsReducer,
  },
});

// Ayarlar dəyişəndə localStorage-a yazırıq.
// store.subscribe — hər action-dan sonra çağırılır, ona görə yalnız
// settings obyekti həqiqətən dəyişəndə yazırıq.
let previousSettings = store.getState().settings;
store.subscribe(() => {
  const { settings } = store.getState();
  if (settings === previousSettings) return;
  previousSettings = settings;
  try {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  } catch {
    // localStorage bağlıdırsa — keçirik
  }
});

export default store;
