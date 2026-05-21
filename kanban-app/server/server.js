// server/server.js
require('express-async-errors');
const express = require('express');
const cors = require('cors');
const { PORT, CLIENT_URL } = require('./config/env');

// Роуты
const authRoutes = require('./routes/auth.routes');
const boardRoutes = require('./routes/board.routes');
const listRoutes = require('./routes/list.routes');
const cardRoutes = require('./routes/card.routes');

const app = express();

// ── Middleware ───────────────────────────────────────────
app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json());

// ── API роуты ────────────────────────────────────────────
app.use('/api/auth',   authRoutes);
app.use('/api/boards', boardRoutes);
app.use('/api/lists',  listRoutes);
app.use('/api/cards',  cardRoutes);

// ── Health check ─────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// ── Глобальный обработчик ошибок ─────────────────────────
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);
  const status = err.statusCode || 500;
  res.status(status).json({
    message: err.message || 'Внутренняя ошибка сервера',
  });
});

app.listen(PORT, () => {
  console.log(`✅ Сервер запущен на http://localhost:${PORT}`);
});