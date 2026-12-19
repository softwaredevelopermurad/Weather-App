// 📁 backend/models/WeatherCache.js

const { Schema, model } = require('mongoose');

/**
 * Weather API cavablarının cache-i.
 * Eyni şəhər üçün hər dəfə API-yə sorğu göndərməmək üçün (gündəlik limit var).
 * expiresAt keçəndə MongoDB sənədi avtomatik silir (TTL index).
 */
const weatherCacheSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    data: { type: Schema.Types.Mixed, required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, versionKey: false }
);

weatherCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = model('WeatherCache', weatherCacheSchema);