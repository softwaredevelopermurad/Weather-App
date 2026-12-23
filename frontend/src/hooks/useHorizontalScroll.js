// 📁 frontend/src/hooks/useHorizontalScroll.js

// ============================================================
//  useHorizontalScroll — üfüqi sürüşən siyahı üçün (saatlıq proqnoz)
// ------------------------------------------------------------
//  const { ref, canScrollBack, canScrollForward, scroll } = useHorizontalScroll(key);
//  <ol ref={ref}>...</ol>
//  <button onClick={() => scroll(1)}>→</button>
//
//  - canScrollBack / canScrollForward — siyahının solunda/sağında gizli hissə varmı
//    (oxları aktiv etmək və kənarları solğunlaşdırmaq üçün)
//  - scroll(1) / scroll(-1) — bir "ekran" irəli / geri
//  - contentKey — məzmun dəyişəndə (yeni şəhər) siyahı əvvələ qayıdır
//
//  ref adi useRef deyil, "callback ref"-dir (setNode): element ekrana gələndə
//  state yenilənir və effekt yenidən işləyir. Komponent əvvəl boş render olunsa belə işləyir.
// ============================================================

import { useCallback, useEffect, useState } from "react";

export default function useHorizontalScroll(contentKey) {
  const [node, setNode] = useState(null);
  const [edges, setEdges] = useState({ back: false, forward: false });

  useEffect(() => {
    if (!node) return;

    // Yeni məzmun — siyahını əvvələ qaytarırıq
    node.scrollTo({ left: 0 });

    function update() {
      const max = node.scrollWidth - node.clientWidth;
      // 4px tolerantlıq — yuvarlaqlaşdırma xətaları oxu "yanıb-sönən" etməsin
      const back = node.scrollLeft > 4;
      const forward = node.scrollLeft < max - 4;
      setEdges((prev) =>
        prev.back === back && prev.forward === forward
          ? prev
          : { back, forward },
      );
    }

    // ResizeObserver observe edən kimi bir dəfə özü çağırılır → ilkin vəziyyət hesablanır.
    // Ekran eni dəyişəndə (telefonu çevirəndə) də yenidən hesablanır.
    const observer = new ResizeObserver(update);
    observer.observe(node);
    node.addEventListener("scroll", update, { passive: true });

    return () => {
      observer.disconnect();
      node.removeEventListener("scroll", update);
    };
  }, [node, contentKey]);

  const scroll = useCallback(
    (direction) => {
      if (!node) return;
      // İstifadəçi animasiyanı söndürübsə — birdən keçirik
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      node.scrollBy({
        left: direction * node.clientWidth * 0.8,
        behavior: reduce ? "auto" : "smooth",
      });
    },
    [node],
  );

  return {
    ref: setNode,
    canScrollBack: edges.back,
    canScrollForward: edges.forward,
    scroll,
  };
}
