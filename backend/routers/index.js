// 📁 backend/routers/index.js

const { Router } = require('express');
const mongoose = require('mongoose');
const weatherRouter = require('./weatherRouter');
const historyRouter = require('./historyRouter');

const router = Router();

const DB_STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

// GET /api/health — server və DB işləyirmi?
router.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      database: DB_STATES[mongoose.connection.readyState] || 'unknown',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/weather', weatherRouter);
router.use('/history', historyRouter);

module.exports = router;