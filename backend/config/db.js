// 📁 backend/config/db.js

// ============================================================
//  MONGODB BAĞLANTISI
// ------------------------------------------------------------
//  connectDB()    → MongoDB-yə qoşulur (app.js server başlayanda çağırır)
//  disconnectDB() → bağlantını bağlayır (server dayananda və scriptlərdə)
//
//  Mongoose — MongoDB ilə JavaScript obyektləri kimi işləməyə imkan verən kitabxanadır.
// ============================================================

const mongoose = require("mongoose");
// config/index.js — oradan MONGO_URI-ni (config.mongoUri) götürürük
const config = require("./index");

async function connectDB() {
  // strictQuery: true — sxemdə olmayan sahələrlə axtarış edəndə (məs. find({ yoxSahə: 1 }))
  // Mongoose həmin sahəni sorğudan atır. Səhv yazılmış sahə adları problem yaratmasın deyə.
  mongoose.set("strictQuery", true);

  try {
    // MongoDB-yə qoşuluruq. await — qoşulma bitənə qədər gözləyirik.
    const conn = await mongoose.connect(config.mongoUri, {
      // 10 saniyə ərzində server tapılmasa, xəta ver (default 30 saniyədir — çox uzundur)
      serverSelectionTimeoutMS: 10000,
    });
    // Uğurlu olsa, hansı hosta və hansı bazaya qoşulduğumuzu yazırıq
    console.log(
      `✅ MongoDB qoşuldu: ${conn.connection.host}/${conn.connection.name}`,
    );
    return conn;
  } catch (err) {
    // Qoşulmaq alınmasa, başa düşülən mesajla yeni xəta atırıq.
    // Ən çox səbəblər: MongoDB işləmir, MONGO_URI səhvdir, Atlas-da IP icazəsi yoxdur.
    throw new Error(
      `MongoDB-yə qoşulmaq olmadı (${err.message}). ` +
        "MONGO_URI düzgündürmü və MongoDB işləyirmi?",
    );
  }
}

// Bağlantını səliqəli bağlayır (açıq qalan sorğular bitəndən sonra).
async function disconnectDB() {
  await mongoose.connection.close();
  console.log("MongoDB bağlantısı bağlandı");
}

// Hər iki funksiyanı export edirik: const { connectDB, disconnectDB } = require('./config/db');
module.exports = { connectDB, disconnectDB };
