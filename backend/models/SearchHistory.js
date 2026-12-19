// 📁 backend/models/SearchHistory.js

const { Schema, model } = require('mongoose');

/**
 * Axtarılan şəhərlər.
 * Eyni şəhər yenidən axtarılanda yeni sənəd yaranmır,
 * searchCount artır və lastSearchedAt yenilənir.
 */
const searchHistorySchema = new Schema(
  {
    // Koordinatlardan düzəlir: "40.38,49.89" — eyni yer iki dəfə yazılmasın deyə
    cityKey: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    originalName: { type: String, trim: true },
    country: { type: String, trim: true },
    state: { type: String, trim: true },
    lat: { type: Number, required: true, min: -90, max: 90 },
    lon: { type: Number, required: true, min: -180, max: 180 },
    searchCount: { type: Number, default: 0, min: 0 },
    lastSearchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, versionKey: false }
);

searchHistorySchema.index({ lastSearchedAt: -1 });
searchHistorySchema.index({ searchCount: -1, lastSearchedAt: -1 });

searchHistorySchema.statics.buildKey = function buildKey(lat, lon) {
  return `${Number(lat).toFixed(2)},${Number(lon).toFixed(2)}`;
};

/**
 * Axtarışı tarixçəyə yazır (yoxdursa yaradır, varsa sayğacı artırır).
 */
searchHistorySchema.statics.recordSearch = function recordSearch(location) {
  const { name, originalName, country, state, lat, lon } = location;

  return this.findOneAndUpdate(
    { cityKey: this.buildKey(lat, lon) },
    {
      $set: { name, originalName, country, state, lat, lon, lastSearchedAt: new Date() },
      $inc: { searchCount: 1 },
    },
    { upsert: true, returnDocument: 'after', runValidators: true }
  );
};

module.exports = model('SearchHistory', searchHistorySchema);