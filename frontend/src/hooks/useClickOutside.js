// 📁 frontend/src/hooks/useClickOutside.js

// ============================================================
//  useClickOutside — elementdən kənara klikləyəndə funksiya çağırır
// ------------------------------------------------------------
//  Autocomplete siyahısını bağlamaq üçün istifadə olunur:
//    const ref = useRef(null);
//    useClickOutside(ref, () => setOpen(false));
//    <div ref={ref}>...</div>
// ============================================================

import { useEffect, useRef } from "react";

export default function useClickOutside(ref, handler) {
  // Handler-i ref-də saxlayırıq ki, hər render-də listener yenidən qoşulmasın
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    function onPointerDown(event) {
      // Klik elementin İÇİNDƏdirsə — heç nə etmirik
      if (!ref.current || ref.current.contains(event.target)) return;
      handlerRef.current(event);
    }
    // pointerdown — həm siçan, həm toxunma (telefon) üçün işləyir
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [ref]);
}
