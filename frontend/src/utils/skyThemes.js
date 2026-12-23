// 📁 frontend/src/utils/skyThemes.js

// ============================================================
//  SƏMA TEMALARI
// ------------------------------------------------------------
//  Səhifənin yuxarı hissəsinin rəngi havaya və gecə/gündüzə görə dəyişir.
//
//  Necə işləyir:
//    1) index.css-də @theme içində --color-weather-* dəyişənləri var,
//       Tailwind onlardan sinif düzəldir: bg-weather-top, text-weather-ink ...
//    2) getSkyStyle() həmin dəyişənlərin YENİ dəyərlərini qaytarır.
//    3) HomePage onları style={...} ilə ən üst elementə yazır →
//       içindəki bütün "weather" sinifləri avtomatik yeni rəngləri götürür.
//    4) index.css-də bu dəyişənlər @property ilə "rəng" kimi qeydiyyatdan keçib,
//       ona görə tema dəyişəndə rənglər birdən yox, yumşaq keçidlə dəyişir
//       (.sky-transition sinfi).
// ============================================================

// Tünd fonlar üçün ağ mətn
const LIGHT_TEXT = {
  ink: "#ffffff",
  soft: "rgb(255 255 255 / 0.8)",
  line: "rgb(255 255 255 / 0.3)",
  field: "rgb(255 255 255 / 0.12)",
};

// Açıq fonlar (gündüz qar, duman) üçün tünd mətn
const DARK_TEXT = {
  ink: "#10233f",
  soft: "rgb(16 35 63 / 0.72)",
  line: "rgb(16 35 63 / 0.2)",
  field: "rgb(16 35 63 / 0.06)",
};

// top / bottom — fonun yuxarı və aşağı rəngi (gradient)
export const SKY_THEMES = {
  "clear-day": { top: "#1a5bbf", bottom: "#2c74d6", ...LIGHT_TEXT },
  "clear-night": { top: "#0b1a33", bottom: "#1b3260", ...LIGHT_TEXT },
  "clouds-day": { top: "#4a5d73", bottom: "#63778d", ...LIGHT_TEXT },
  "clouds-night": { top: "#1c2633", bottom: "#2d3a4b", ...LIGHT_TEXT },
  "rain-day": { top: "#2d4760", bottom: "#46627c", ...LIGHT_TEXT },
  "rain-night": { top: "#101c2a", bottom: "#213349", ...LIGHT_TEXT },
  "storm-day": { top: "#252a3a", bottom: "#3b4157", ...LIGHT_TEXT },
  "storm-night": { top: "#12141c", bottom: "#252938", ...LIGHT_TEXT },
  "snow-day": { top: "#d6e2ee", bottom: "#eef3f8", ...DARK_TEXT },
  "snow-night": { top: "#24324a", bottom: "#3a4b65", ...LIGHT_TEXT },
  "mist-day": { top: "#aeb8c3", bottom: "#c9d0d8", ...DARK_TEXT },
  "mist-night": { top: "#2a3038", bottom: "#3d4550", ...LIGHT_TEXT },
};

/**
 * Hava vəziyyətinə görə tema adını seçir: "clear-day", "rain-night" ...
 * condition.main backend-dən həmişə ingiliscə gəlir: "Clear", "Rain", "Snow"...
 */
export function getSkyThemeName(condition, isDay = true) {
  const main = condition?.main || "Clear";

  let type;
  if (main === "Clear") type = "clear";
  else if (main === "Clouds") type = "clouds";
  else if (main === "Rain" || main === "Drizzle") type = "rain";
  else if (main === "Thunderstorm") type = "storm";
  else if (main === "Snow") type = "snow";
  else type = "mist"; // Mist, Fog, Haze, Smoke, Dust, Sand...

  return `${type}-${isDay ? "day" : "night"}`;
}

/**
 * Temanı React-in style obyektinə çevirir:
 *   { "--color-weather-top": "#1a5bbf", "--color-weather-ink": "#ffffff", ... }
 */
export function getSkyStyle(themeName) {
  const theme = SKY_THEMES[themeName] || SKY_THEMES["clear-day"];
  return {
    "--color-weather-top": theme.top,
    "--color-weather-bottom": theme.bottom,
    "--color-weather-ink": theme.ink,
    "--color-weather-soft": theme.soft,
    "--color-weather-line": theme.line,
    "--color-weather-field": theme.field,
  };
}

/**
 * Telefon brauzerinin yuxarı panelinin rəngi (<meta name="theme-color">).
 * Səmanın yuxarı rəngi ilə eyni olur — panel ilə səhifə bir bütöv görünür.
 */
export function getSkyColor(themeName) {
  return (SKY_THEMES[themeName] || SKY_THEMES["clear-day"]).top;
}
