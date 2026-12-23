// 📁 frontend/src/hooks/useGeolocation.js

// ============================================================
//  useGeolocation — brauzerdən istifadəçinin koordinatlarını alır
// ------------------------------------------------------------
//  const { locate, loading, error } = useGeolocation();
//  const coords = await locate();   →  { lat: 40.41, lon: 49.87 }
//
//  Backend ?lat=&lon= ilə sorğunu qəbul edir, ona görə şəhər adı lazım deyil.
//  Qeyd: brauzer geolocation-u yalnız https və ya localhost-da işləyir.
// ============================================================

import { useCallback, useState } from "react";

export default function useGeolocation() {
  const [loading, setLoading] = useState(false);
  // error — tərcümə açarı: "geoUnsupported" və ya "geoDenied"
  const [error, setError] = useState(null);

  const locate = useCallback(() => {
    // navigator.geolocation callback ilə işləyir, biz onu Promise-ə çeviririk
    return new Promise((resolve, reject) => {
      if (!("geolocation" in navigator)) {
        setError("geoUnsupported");
        reject(new Error("geoUnsupported"));
        return;
      }

      setLoading(true);
      setError(null);

      navigator.geolocation.getCurrentPosition(
        // Uğurlu: koordinatları 4 rəqəmə qədər yuvarlaqlaşdırırıq (~10 m kifayətdir)
        (position) => {
          setLoading(false);
          resolve({
            lat: Number(position.coords.latitude.toFixed(4)),
            lon: Number(position.coords.longitude.toFixed(4)),
          });
        },
        // Xəta: icazə verilmədi, yer tapılmadı və ya vaxt bitdi
        () => {
          setLoading(false);
          setError("geoDenied");
          reject(new Error("geoDenied"));
        },
        // 10 saniyə gözləyirik; 10 dəqiqəlik köhnə nəticə də yarayır
        { timeout: 10000, maximumAge: 10 * 60 * 1000 },
      );
    });
  }, []);

  return { locate, loading, error };
}
