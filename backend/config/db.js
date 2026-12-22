// 📁 backend/config/db.js

// ============================================================
//  MONGODB BAĞLANTISI
// ------------------------------------------------------------
//  connectDB()    → MongoDB-yə qoşulur (app.js server başlayanda çağırır)
//  disconnectDB() → bağlantını bağlayır (server dayananda və scriptlərdə)
//
//  Mongoose — MongoDB ilə JavaScript obyektləri kimi işləməyə imkan verən kitabxanadır.
//    Model yaradırsınız (məs. User), sonra User.find(), User.create() kimi
//    metodlarla bazaya yazıb-oxuyursunuz. Mongoose bunları MongoDB əmrlərinə çevirir.
//
//  Bağlantı bir dəfə açılır və proqram boyu istifadə olunur: mongoose.connect()
//  ümumi "mongoose.connection" obyektini qoşur və mongoose.model() ilə yaradılan
//  bütün modellər avtomatik ondan istifadə edir. Yəni model fayllarında yenidən
//  connect etmək lazım deyil.
//
//  İstifadə (app.js-də təxminən belə):
//    const config = require("./config");
//    const { connectDB, disconnectDB } = require("./config/db");
//
//    async function start() {
//      config.validateConfig();   // 1) .env dəyərləri yerindədirmi?
//      await connectDB();         // 2) bazaya qoşul (alınmasa — xəta atılır)
//      app.listen(config.port);   // 3) yalnız bundan sonra sorğu qəbul et
//    }
//    start().catch((err) => {
//      console.error(err.message);
//      process.exit(1);           // 1 = "xəta ilə dayandı"
//    });
//
//    // Ctrl+C basılanda (SIGINT siqnalı) bağlantını səliqəli bağla:
//    process.on("SIGINT", async () => {
//      await disconnectDB();
//      process.exit(0);           // 0 = "normal dayandı"
//    });
// ============================================================

// mongoose paketini götürürük (npm install mongoose ilə quraşdırılıb).
const mongoose = require("mongoose");
// config/index.js — oradan MONGO_URI-ni (config.mongoUri) götürürük
// "./index" — bu faylla eyni qovluqdakı index.js ("./" = cari qovluq).
// config/index.js yüklənən anda config.env də oxunur, ona görə
// config.mongoUri burada artıq doludur.
const config = require("./index");

// async — funksiya Promise qaytarır və içində await işlətmək olar.
// Çağıran tərəf "await connectDB()" yazaraq qoşulma bitənə qədər gözləyir.
async function connectDB() {
  // strictQuery: true — sxemdə olmayan sahələrlə axtarış edəndə (məs. find({ yoxSahə: 1 }))
  // Mongoose həmin sahəni sorğudan atır. Səhv yazılmış sahə adları problem yaratmasın deyə.
  //
  // ⚠ Diqqət — bunun gözlənilməz nəticəsi var. Tutaq ki, User sxemində "email" var:
  //   User.find({ emial: "a@b.com" })      ← hərf səhvi
  //     strictQuery: true    → filtr atılır, sorğu find({}) olur → BÜTÜN istifadəçilər qayıdır
  //     strictQuery: false   → filtr olduğu kimi gedir → heç nə tapılmır
  //     strictQuery: "throw" → xəta atır: Path "emial" is not in schema ...
  //   deleteMany({ emial: ... }) olsa, true halında BÜTÜN sənədlər silinə bilər.
  //   Səhv sahə adını dərhal görmək istəyirsinizsə, "throw" dəyəri daha təhlükəsizdir.
  //   (Mongoose 9 ilə yoxlanılıb.)
  //
  // mongoose.set(...) — bütün layihə üçün ümumi ayar; connect-dən əvvəl çağırılır.
  mongoose.set("strictQuery", true);

  // try { ... } catch (err) { ... } — try içində xəta olsa, proqram dağılmır,
  // icra catch blokuna keçir və xəta "err" dəyişənində olur.
  try {
    // MongoDB-yə qoşuluruq. await — qoşulma bitənə qədər gözləyirik.
    // 1-ci parametr: config.env-dəki MONGO_URI.
    // 2-ci parametr: əlavə seçimlər obyekti.
    const conn = await mongoose.connect(config.mongoUri, {
      // 10 saniyə ərzində server tapılmasa, xəta ver (default 30 saniyədir — çox uzundur)
      // Yəni MongoDB əlçatan deyilsə, server 30 yox, 10 saniyədən sonra xəbər verir.
      serverSelectionTimeoutMS: 10000,
    });
    // conn — mongoose obyektinin özüdür; conn.connection — açılmış bağlantı:
    //   .host → qoşulduğumuz serverin ünvanı (Atlas-da cluster-in serverlərindən biri)
    //   .name → baza adı (MONGO_URI-də baza adı yazılmayıbsa "test")
    // Uğurlu olsa, hansı hosta və hansı bazaya qoşulduğumuzu yazırıq
    // Nəticə məs.:  ✅ MongoDB qoşuldu: ac-xxxx-shard-00-01.pci3r5v.mongodb.net/test
    console.log(
      `✅ MongoDB qoşuldu: ${conn.connection.host}/${conn.connection.name}`,
    );
    // Bağlantını qaytarırıq — çağıran tərəfə lazım olsa istifadə edə bilər.
    return conn;
  } catch (err) {
    // Qoşulmaq alınmasa, başa düşülən mesajla yeni xəta atırıq.
    // Ən çox səbəblər: MongoDB işləmir, MONGO_URI səhvdir, Atlas-da IP icazəsi yoxdur.
    //
    // Tez-tez görülən mesajlar (err.message) və səbəbləri:
    //   "connect ECONNREFUSED 127.0.0.1:27017"
    //       → lokal MongoDB işə salınmayıb
    //   "bad auth : Authentication failed"
    //       → MONGO_URI-dəki istifadəçi adı və ya şifrə səhvdir
    //   "querySrv ENOTFOUND _mongodb._tcp...."
    //       → cluster ünvanı səhvdir və ya internet/DNS problemi var
    //   "Could not connect to any servers in your MongoDB Atlas cluster..."
    //       → Atlas → Network Access-də IP ünvanınıza icazə yoxdur
    //
    // throw — funksiyanı dayandırır və xətanı çağıran tərəfə (app.js) ötürür.
    // Burada process.exit() çağırmırıq: xəta olanda nə ediləcəyinə app.js qərar verir.
    // Orijinal səbəb (err.message) mötərizədə saxlanılır ki, itməsin.
    throw new Error(
      `MongoDB-yə qoşulmaq olmadı (${err.message}). ` +
        "MONGO_URI düzgündürmü və MongoDB işləyirmi?",
    );
  }
}

// Bağlantını səliqəli bağlayır (açıq qalan sorğular bitəndən sonra).
// Nə vaxt lazımdır?
//   - Server dayandırılanda (Ctrl+C, deploy zamanı yenidən başlama).
//   - Bir dəfəlik scriptlərdə (məs. bazaya test məlumatı yazan "seed" script):
//     bağlantı açıq qalsa, Node.js prosesi bitmir və terminal "ilişib qalır".
// İstifadə:  await disconnectDB();
async function disconnectDB() {
  await mongoose.connection.close();
  console.log("MongoDB bağlantısı bağlandı");
}

// Hər iki funksiyanı export edirik: const { connectDB, disconnectDB } = require('./config/db');
// (Yol çağıran faylın yerindən asılıdır: app.js-dən "./config/db",
//  scripts/ qovluğundan "../config/db".)
module.exports = { connectDB, disconnectDB };
