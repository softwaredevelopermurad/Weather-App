// 📁 backend/app.js

// ============================================================
//  ƏSAS FAYL — serveri işə salan fayl
// ------------------------------------------------------------
//  "npm run dev" və ya "npm start" yazanda bu fayl işləyir.
//  Etdiyi işlər, sırası ilə:
//    1) Express tətbiqini yaradır
//    2) Ümumi middleware-ləri qoşur (təhlükəsizlik, CORS, JSON, log)
//    3) Route-ları qoşur (/api/...)
//    4) Xəta idarəsini qoşur (həmişə ən sonda)
//    5) config.env-i yoxlayır → MongoDB-yə qoşulur → serveri dinləməyə başlayır
//
//  Bir sorğunun yolu:
//    brauzer → helmet → cors → express.json → morgan → rateLimiter → router
//            → validator → controller → cavab
//    (xəta olsa → errorHandler → xəta cavabı)
// ============================================================

// express — Node.js üçün veb server kitabxanası
const express = require("express");
// cors   — başqa ünvanda işləyən frontend-in (məs. localhost:5173) bu API-yə müraciət etməsinə icazə verir
const cors = require("cors");
// helmet — cavablara təhlükəsizlik başlıqları (security headers) əlavə edir
const helmet = require("helmet");
// morgan — hər sorğunu konsola yazır: "GET /api/weather?city=Baku 200 45 ms"
const morgan = require("morgan");

// config/index.js — config.env bu anda oxunur
const config = require("./config");
const { connectDB, disconnectDB } = require("./config/db");
// routers/index.js — bütün route-lar
const routes = require("./routers");
const { apiLimiter } = require("./middleware/rateLimiter");
const { notFound, errorHandler } = require("./middleware/errorHandler");

// Express tətbiqini yaradırıq
const app = express();

// Render, Railway kimi hostinqlərdə real IP-ni görmək üçün (rate limit düzgün işləsin)
// (Belə hostinqlərdə sorğu əvvəl proxy-dən keçir; bu ayar olmasa, bütün istifadəçilər
//  proxy-nin eyni IP-si ilə görünər və limit hamıya birlikdə tətbiq olunar.)
if (config.env === "production") app.set("trust proxy", 1);

// ---------- Middleware-lər ----------
// app.use(...) — hər sorğu üçün işləyən funksiyanı qoşur. Sıra vacibdir: yuxarıdan aşağı işləyir.

// Təhlükəsizlik başlıqları
app.use(helmet());
// CORS: hansı frontend ünvanlarına icazə verilsin
app.use(
  cors({
    // origin — sorğunun gəldiyi frontend ünvanı (məs. "http://localhost:5173")
    origin(origin, callback) {
      // Postman / curl kimi origin-siz sorğulara icazə veririk
      // Həmçinin CLIENT_URL-də "*" yazılıbsa və ya bu ünvan siyahıdadırsa — icazə var
      if (
        !origin ||
        config.clientUrls.includes("*") ||
        config.clientUrls.includes(origin)
      ) {
        return callback(null, true);
      }
      // Siyahıda deyil — brauzer sorğunu bloklayacaq (konsolda CORS xətası görünəcək)
      return callback(null, false);
    },
  }),
);
// JSON body-ni oxuyur (POST/PUT sorğuları üçün req.body). 10 KB-dan böyük body qəbul edilmir.
app.use(express.json({ limit: "10kb" }));
// Sorğu logları yalnız development rejimində
if (config.env === "development") app.use(morgan("dev"));

// ---------- Route-lar ----------
// Ana səhifə: http://localhost:5000 açanda serverin işlədiyini və endpoint-ləri göstərir
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Weather API işləyir 🌤️",
    endpoints: {
      health: "GET /api/health",
      weather: "GET /api/weather?city=Baku",
      current: "GET /api/weather/current?city=Baku",
      forecast: "GET /api/weather/forecast?city=Baku",
      search: "GET /api/weather/search?q=Bak",
      recent: "GET /api/history/recent",
      popular: "GET /api/history/popular",
    },
  });
});

// Bütün /api/... sorğuları əvvəl rate limiter-dən, sonra router-dən keçir
app.use("/api", apiLimiter, routes);

// ---------- Xətalar ----------
// Bu ikisi MÜTLƏQ route-lardan sonra olmalıdır:
// heç bir route uyğun gəlməsə → notFound (404), istənilən xəta → errorHandler
app.use(notFound);
app.use(errorHandler);

// ---------- Serveri başlatmaq ----------
async function start() {
  // 1) config.env-də MONGO_URI və OPENWEATHER_API_KEY varmı? Yoxdursa — xəta, server başlamır.
  config.validateConfig();
  // 2) MongoDB-yə qoşuluruq (alınmasa — xəta, server başlamır)
  await connectDB();

  // 3) Serveri portda dinləməyə başlayırıq
  const server = app.listen(config.port, () => {
    console.log(
      `🚀 Server işləyir: http://localhost:${config.port} (${config.env})`,
    );
  });

  // Serveri səliqəli dayandırmaq (graceful shutdown):
  // yeni sorğu qəbul etmirik, açıq sorğular bitir, sonra DB bağlanır.
  const shutdown = (signal) => {
    console.log(`\n${signal} alındı, server dayandırılır...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  // SIGINT — terminalda Ctrl+C basanda; SIGTERM — hostinq serveri dayandıranda
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

// "node app.js" ilə işə salınanda server başlayır; require() edildikdə isə yalnız app export olunur (testlər üçün)
// require.main === module → bu fayl birbaşa işə salınıb (başqa fayldan require edilməyib)
if (require.main === module) {
  start().catch((err) => {
    // validateConfig və ya connectDB xəta atsa, səbəbi yazırıq və prosesi dayandırırıq
    console.error(`❌ Server başlamadı: ${err.message}`);
    process.exit(1);
  });
}

module.exports = app;
