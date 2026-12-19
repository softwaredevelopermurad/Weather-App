// 📁 backend/scripts/checkApiKey.js

/**
 * OpenWeatherMap API açarının işlədiyini yoxlayır (DB lazım deyil).
 * İstifadə:  npm run check-api            (default: Baku)
 *            npm run check-api -- London
 */
const config = require('../config');
const weatherApi = require('../utils/weatherApi');

async function main() {
  config.validateConfig({ requireDb: false });

  const city = process.argv[2] || 'Baku';
  console.log(`🔎 "${city}" axtarılır...`);

  const results = await weatherApi.geocodeCity(city, 1);
  if (!results.length) {
    console.log(`⚠️  API açarı işləyir, amma "${city}" tapılmadı.`);
    return;
  }

  const { lat, lon, name, country } = results[0];
  const weather = await weatherApi.getCurrentWeather({
    lat,
    lon,
    units: config.weather.defaultUnits,
    lang: config.weather.defaultLang,
  });

  console.log('✅ API açarı işləyir!');
  console.log(`   ${name}, ${country}: ${weather.main.temp}° — ${weather.weather[0].description}`);
}

main().catch((err) => {
  console.error(`❌ ${err.message}`);
  if (err.code === 'WEATHER_API_KEY_INVALID') {
    console.error('   Yeni yaradılmış açarın aktivləşməsi bir neçə dəqiqədən 2 saata qədər çəkə bilər.');
  }
  process.exit(1);
});