const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const config = require('./config');
const { connectDB, disconnectDB } = require('./config/db');
const routes = require('./routers');
const { apiLimiter } = require('./middleware/rateLimiter');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Render, Railway kimi hostinqlərdə real IP-ni görmək üçün (rate limit düzgün işləsin)
if (config.env === 'production') app.set('trust proxy', 1);

// ---------- Middleware-lər ----------
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Postman / curl kimi origin-siz sorğulara icazə veririk
      if (!origin || config.clientUrls.includes('*') || config.clientUrls.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);
app.use(express.json({ limit: '10kb' }));
if (config.env === 'development') app.use(morgan('dev'));

// ---------- Route-lar ----------
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Weather API işləyir 🌤️',
    endpoints: {
      health: 'GET /api/health',
      weather: 'GET /api/weather?city=Baku',
      current: 'GET /api/weather/current?city=Baku',
      forecast: 'GET /api/weather/forecast?city=Baku',
      search: 'GET /api/weather/search?q=Bak',
      recent: 'GET /api/history/recent',
      popular: 'GET /api/history/popular',
    },
  });
});

app.use('/api', apiLimiter, routes);

// ---------- Xətalar ----------
app.use(notFound);
app.use(errorHandler);

// ---------- Serveri başlatmaq ----------
async function start() {
  config.validateConfig();
  await connectDB();

  const server = app.listen(config.port, () => {
    console.log(`🚀 Server işləyir: http://localhost:${config.port} (${config.env})`);
  });

  const shutdown = (signal) => {
    console.log(`\n${signal} alındı, server dayandırılır...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

// "node app.js" ilə işə salınanda server başlayır; require() edildikdə isə yalnız app export olunur (testlər üçün)
if (require.main === module) {
  start().catch((err) => {
    console.error(`❌ Server başlamadı: ${err.message}`);
    process.exit(1);
  });
}

module.exports = app;