// 📁 backend/scripts/checkApiKey.js

// ============================================================
//  SKRİPT: API açarını yoxlamaq
// ------------------------------------------------------------
//  Serveri işə salmadan, sadəcə OpenWeatherMap açarının işlədiyini yoxlayır.
//  Yeni açar alanda və ya "WEATHER_API_KEY_INVALID" xətası görəndə faydalıdır.
//  package.json-da "check-api" skripti kimi qeyd olunub.
// ============================================================

/**
 * OpenWeatherMap API açarının işlədiyini yoxlayır (DB lazım deyil).
 * İstifadə:  npm run check-api            (default: Baku)
 *            npm run check-api -- London
 */
// require('../config') — config.env bu anda oxunur
const config = require("../config");
const weatherApi = require("../utils/weatherApi");

async function main() {
  // Yalnız API açarını yoxlayırıq; requireDb: false — MONGO_URI burada lazım deyil
  config.validateConfig({ requireDb: false });

  // process.argv — terminalda yazılan sözlər: [node, skriptin yolu, 1-ci arqument, ...]
  // "npm run check-api -- London" yazılsa, process.argv[2] = 'London' olur.
  const city = process.argv[2] || "Baku";
  console.log(`🔎 "${city}" axtarılır...`);

  // 1) Şəhəri tapırıq (açar səhvdirsə, xəta elə burada atılır və aşağıdakı catch-ə düşür)
  const results = await weatherApi.geocodeCity(city, 1);
  if (!results.length) {
    console.log(`⚠️  API açarı işləyir, amma "${city}" tapılmadı.`);
    return;
  }

  // 2) Həmin şəhərin hazırkı havasını götürürük
  const { lat, lon, name, country } = results[0];
  const weather = await weatherApi.getCurrentWeather({
    lat,
    lon,
    units: config.weather.defaultUnits,
    lang: config.weather.defaultLang,
  });

  // 3) Hər şey alındı — nəticəni göstəririk
  console.log("✅ API açarı işləyir!");
  console.log(
    `   ${name}, ${country}: ${weather.main.temp}° — ${weather.weather[0].description}`,
  );
}

// main() xəta atsa — mesajı yazırıq və skripti xəta kodu (1) ilə bitiririk
main().catch((err) => {
  console.error(`❌ ${err.message}`);
  if (err.code === "WEATHER_API_KEY_INVALID") {
    console.error(
      "   Yeni yaradılmış açarın aktivləşməsi bir neçə dəqiqədən 2 saata qədər çəkə bilər.",
    );
  }
  process.exit(1);
});
