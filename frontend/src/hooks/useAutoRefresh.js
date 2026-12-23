// 📁 frontend/src/hooks/useAutoRefresh.js

// ============================================================
//  useAutoRefresh — havanı istifadəçi heç nə etmədən təzə saxlayır
// ------------------------------------------------------------
//  useAutoRefresh({ updatedAt, maxAge, onStale, onOnline });
//
//  1) Tab arxa planda qalıb geri açılanda (visibilitychange) məlumat
//     maxAge-dən köhnədirsə → onStale()
//  2) Səhifə açıq qalıbsa, dəqiqədə bir yoxlayırıq → köhnədirsə onStale()
//  3) İnternet kəsilib geri gələndə (online hadisəsi) → onOnline()
//
//  Funksiyaları ref-də saxlayırıq ki, hər render-də listener-lər yenidən qoşulmasın
//  (useClickOutside-dakı kimi).
// ============================================================

import { useEffect, useRef } from "react";

const CHECK_EVERY_MS = 60 * 1000;

export default function useAutoRefresh({
  updatedAt,
  maxAge,
  onStale,
  onOnline,
}) {
  const latest = useRef({ updatedAt, maxAge, onStale, onOnline });

  // Hər render-dən sonra ən son dəyərləri yadda saxlayırıq
  useEffect(() => {
    latest.current = { updatedAt, maxAge, onStale, onOnline };
  });

  useEffect(() => {
    function checkStale() {
      // Tab gizlidirsə, boş yerə sorğu göndərmirik
      if (document.visibilityState !== "visible") return;
      const { updatedAt, maxAge, onStale } = latest.current;
      if (updatedAt && Date.now() - updatedAt > maxAge) onStale?.();
    }

    function handleOnline() {
      latest.current.onOnline?.();
    }

    document.addEventListener("visibilitychange", checkStale);
    window.addEventListener("online", handleOnline);
    const timer = setInterval(checkStale, CHECK_EVERY_MS);

    return () => {
      document.removeEventListener("visibilitychange", checkStale);
      window.removeEventListener("online", handleOnline);
      clearInterval(timer);
    };
  }, []);
}
