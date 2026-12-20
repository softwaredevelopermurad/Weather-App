// 📁 frontend/src/main.jsx

// ============================================================
//  GİRİŞ NÖQTƏSİ — React tətbiqi buradan başlayır
// ------------------------------------------------------------
//  <Provider>      — Redux store-u bütün komponentlərə verir (useSelector, useDispatch)
//  <BrowserRouter> — URL-ə görə səhifə göstərmək üçün (react-router)
//  <StrictMode>    — development-də potensial səhvləri göstərir
//                    (useEffect-lər iki dəfə işləyir — bu normaldır)
// ============================================================

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router";
import store from "./redux/store";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);