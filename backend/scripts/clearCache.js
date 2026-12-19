// 📁 backend/scripts/clearCache.js

/**
 * Cache-i (və istəsəniz axtarış tarixçəsini) təmizləyir.
 * İstifadə:  npm run clear-cache
 *            npm run clear-cache -- --history     (tarixçəni də silir)
 */
const config = require('../config');
const { connectDB, disconnectDB } = require('../config/db');
const WeatherCache = require('../models/WeatherCache');
const SearchHistory = require('../models/SearchHistory');

async function main() {
  config.validateConfig();
  await connectDB();

  const cache = await WeatherCache.deleteMany({});
  console.log(`🧹 Cache: ${cache.deletedCount} sənəd silindi`);

  if (process.argv.includes('--history')) {
    const history = await SearchHistory.deleteMany({});
    console.log(`🧹 Tarixçə: ${history.deletedCount} sənəd silindi`);
  }

  await disconnectDB();
}

main().catch(async (err) => {
  console.error(`❌ ${err.message}`);
  await disconnectDB().catch(() => {});
  process.exit(1);
});