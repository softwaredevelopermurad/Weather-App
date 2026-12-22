// 📁 backend/routers/index.js

// ============================================================
//  ƏSAS ROUTER (bütün route-ları birləşdirir)
// ------------------------------------------------------------
//  app.js bu faylı "/api" yoluna qoşur: app.use('/api', apiLimiter, routes)
//  Nəticədə yollar belə olur:
//    /api/health    → bu faylda
//    /api/weather/* → weatherRouter.js
//    /api/history/* → historyRouter.js
//
//  Qeyd: bu fayl config/index.js ilə eyni adlıdır, amma tamam başqa fayldır.
//  (app.js-də require("./routers") yazanda Node.js routers/index.js-i açır,
//   require("./config") yazanda isə config/index.js-i.)
//
//  Sorğunun yolu (məs. GET /api/weather/current?city=Baku):
//    app.js        → "/api" uyğun gəldi → apiLimiter → bu router
//    bu fayl       → "/weather" uyğun gəldi → weatherRouter
//    weatherRouter → "/current" uyğun gəldi → validateWeatherQuery → getCurrentWeather
//  Heç biri uyğun gəlməsə → app.js-dəki notFound → 404.
//
//  Yeni route qrupu əlavə etmək (məs. /api/auth):
//    1) routers/authRouter.js yaradın
//    2) burada: const authRouter = require("./authRouter");
//               router.use("/auth", authRouter);
// ============================================================

// Router — route-ları qruplaşdırmaq üçün Express-in "alt tətbiqi"
const { Router } = require("express");
// mongoose — burada yalnız DB bağlantısının vəziyyətini göstərmək üçün lazımdır
// mongoose.connection — config/db.js-də connectDB()-nin açdığı EYNİ bağlantıdır
// (Node.js paketi bir dəfə yükləyir, hamı eyni obyekti alır).
const mongoose = require("mongoose");
// Alt router-lər — hər biri öz route qrupunu saxlayır
const weatherRouter = require("./weatherRouter");
const historyRouter = require("./historyRouter");

const router = Router();

// mongoose.connection.readyState rəqəm qaytarır (0, 1, 2, 3).
// Bu massiv həmin rəqəmi sözə çevirir: 0 → 'disconnected', 1 → 'connected' və s.
//   0 → disconnected  (bağlı deyil)
//   1 → connected     (qoşulub, işləyir)
//   2 → connecting    (qoşulur)
//   3 → disconnecting (bağlanır)
// Massivin indeksi rəqəmə bərabərdir: DB_STATES[1] → "connected".
// Mongoose-da 99 ("uninitialized") dəyəri də var — massivdə yoxdur, DB_STATES[99]
// undefined qaytarır və aşağıdakı || "unknown" onu tutur.
const DB_STATES = ["disconnected", "connected", "connecting", "disconnecting"];

// GET /api/health — server və DB işləyirmi?
// Hostinqlər (Render, Railway) və ya siz özünüz serverin sağlam olub-olmadığını bununla yoxlaya bilərsiniz.
//
// Nümunə cavab:
//   {
//     "success": true,
//     "data": {
//       "status": "ok",
//       "database": "connected",
//       "uptimeSeconds": 3725,
//       "timestamp": "2026-12-21T15:19:32.492Z"
//     }
//   }
//
// Bilmək lazım olanlar:
//   - Baza bağlı olmasa belə cavab 200 və "status": "ok" olur, yalnız
//     "database" sahəsi dəyişir. Hostinq yalnız status koduna baxırsa, bazanın
//     düşdüyünü görməyəcək.
//   - Bu route app.js-də apiLimiter-dən keçir, yəni health yoxlamaları da
//     rate limit sayğacına düşür.
//   - Controller ayrıca faylda deyil, birbaşa burada yazılıb, çünki çox qısadır.
//     (req, res) => {...} — "arrow function", adsız funksiya.
router.get("/health", (req, res) => {
  res.json({
    success: true,
    data: {
      status: "ok",
      database: DB_STATES[mongoose.connection.readyState] || "unknown",
      // Server neçə saniyədir işləyir
      // process.uptime() — Node.js prosesinin başladığı andan keçən saniyə (kəsr ilə);
      // Math.round tam ədədə yuvarlaqlaşdırır. Server yenidən başlayanda 0-dan başlayır.
      uptimeSeconds: Math.round(process.uptime()),
      // Cavabın verildiyi an, ISO formatında və UTC vaxtı ilə ("Z" = UTC).
      // Bakı vaxtı bundan 4 saat irəlidir.
      timestamp: new Date().toISOString(),
    },
  });
});

// Alt router-ləri qoşuruq
// router.use(yol, alt router) — bu yolla başlayan BÜTÜN sorğular alt router-ə ötürülür.
// Alt router yolun qalan hissəsini görür: /api/weather/search → weatherRouter-də "/search".
router.use("/weather", weatherRouter);
router.use("/history", historyRouter);

// app.js-də: const routes = require("./routers");  app.use("/api", apiLimiter, routes);
module.exports = router;
