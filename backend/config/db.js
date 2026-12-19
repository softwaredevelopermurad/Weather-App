// 📁 backend/config/db.js

const mongoose = require('mongoose');
const config = require('./index');

async function connectDB() {
  mongoose.set('strictQuery', true);

  try {
    const conn = await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`✅ MongoDB qoşuldu: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    throw new Error(
      `MongoDB-yə qoşulmaq olmadı (${err.message}). ` +
        'MONGO_URI düzgündürmü və MongoDB işləyirmi?'
    );
  }
}

async function disconnectDB() {
  await mongoose.connection.close();
  console.log('MongoDB bağlantısı bağlandı');
}

module.exports = { connectDB, disconnectDB };