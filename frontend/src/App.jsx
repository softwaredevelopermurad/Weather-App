// 📁 frontend/src/App.jsx

// ============================================================
//  APP — səhifələrin marşrutları (routes)
// ------------------------------------------------------------
//  /      → HomePage
//  digər  → NotFoundPage (404)
// ============================================================

import { useEffect } from "react";
import { Routes, Route } from "react-router";
import { useSelector } from "react-redux";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import "./App.css";

function App() {
  const lang = useSelector((state) => state.settings.lang);

  // <html lang="az"> — brauzer və ekran oxuyucusu səhifənin dilini bilsin
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      {/* "*" — yuxarıdakı yolların heç birinə uyğun gəlməyən hər şey */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;