const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const User = require('./models/User');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
function createApp({ UserModel = User } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
  app.use(express.json({ limit: '20kb' }));
  app.use(cookieParser());
  app.get('/api/health', (_req, res) => res.json({ success: true, message: 'MarketPulse API is available.' }));
  app.use('/api/auth', authRoutes({ UserModel }));
  app.use('/api/users', userRoutes({ UserModel }));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
module.exports = { createApp };
