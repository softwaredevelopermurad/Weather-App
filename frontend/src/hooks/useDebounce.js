// 📁 frontend/src/hooks/useDebounce.js

// ============================================================
//  useDebounce — dəyəri gecikdirərək qaytarır
// ------------------------------------------------------------
//  İstifadəçi "Bakı" yazanda hər hərf üçün (B, Ba, Bak, Bakı) sorğu getməsin deyə.
//  Yazmaq dayandıqdan "delay" ms sonra yeni dəyər qaytarılır.
//
//  const debounced = useDebounce(text, 350);
// ============================================================

import { useEffect, useState } from "react";

export default function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    // "delay" ms sonra dəyəri yeniləyirik
    const timer = setTimeout(() => setDebounced(value), delay);
    // Bu vaxta qədər yeni hərf yazılsa, köhnə taymer ləğv olunur (cleanup)
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
