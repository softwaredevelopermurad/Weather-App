// 📁 backend/scripts/clearCache.js

// ============================================================
//  SKRİPT: Cache-i təmizləmək
// ------------------------------------------------------------
//  MongoDB-dəki bütün cache-i silir. Məsələn, formatters.js-də nəyisə dəyişib
//  nəticəni dərhal görmək istəyəndə (10 dəqiqə gözləmədən) faydalıdır.
//  package.json-da "clear-cache" skripti kimi qeyd olunub.
// ============================================================

/**
 * Cache-i (və istəsəniz axtarış tarixçəsini) təmizləyir.
 * İstifadə:  npm run clear-cache
 *            npm run clear-cache -- --history     (tarixçəni də silir)
 */
const config = require("../config");
const { connectDB, disconnectDB } = require("../config/db");
const WeatherCache = require("../models/WeatherCache");
const SearchHistory = require("../models/SearchHistory");

async function main() {
  // MONGO_URI və API açarı yazılıbmı?
  config.validateConfig();
  // Bazaya qoşuluruq
  await connectDB();

  // Bütün cache sənədlərini silirik
  const cache = await WeatherCache.deleteMany({});
  console.log(`🧹 Cache: ${cache.deletedCount} sənəd silindi`);

  // Terminalda --history yazılıbsa, tarixçəni də silirik
  if (process.argv.includes("--history")) {
    const history = await SearchHistory.deleteMany({});
    console.log(`🧹 Tarixçə: ${history.deletedCount} sənəd silindi`);
  }

  // İş bitdi — bağlantını bağlayırıq ki, skript dayansın
  await disconnectDB();
}

main().catch(async (err) => {
  console.error(`❌ ${err.message}`);
  // Xəta olsa da bağlantını bağlamağa çalışırıq.
  // .catch(() => {}) — bağlamaq da alınmasa, o xətanı nəzərə almırıq.
  await disconnectDB().catch(() => {});
  process.exit(1);
});
