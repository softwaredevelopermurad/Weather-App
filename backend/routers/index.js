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
// ============================================================

const { Router } = require("express");
// mongoose — burada yalnız DB bağlantısının vəziyyətini göstərmək üçün lazımdır
const mongoose = require("mongoose");
const weatherRouter = require("./weatherRouter");
const historyRouter = require("./historyRouter");

const router = Router();

// mongoose.connection.readyState rəqəm qaytarır (0, 1, 2, 3).
// Bu massiv həmin rəqəmi sözə çevirir: 0 → 'disconnected', 1 → 'connected' və s.
const DB_STATES = ["disconnected", "connected", "connecting", "disconnecting"];

// GET /api/health — server və DB işləyirmi?
// Hostinqlər (Render, Railway) və ya siz özünüz serverin sağlam olub-olmadığını bununla yoxlaya bilərsiniz.
router.get("/health", (req, res) => {
  res.json({
    success: true,
    data: {
      status: "ok",
      database: DB_STATES[mongoose.connection.readyState] || "unknown",
      // Server neçə saniyədir işləyir
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

// Alt router-ləri qoşuruq
router.use("/weather", weatherRouter);
router.use("/history", historyRouter);

module.exports = router;
