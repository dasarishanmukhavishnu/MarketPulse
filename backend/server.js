require('dotenv').config();
const mongoose = require('mongoose');
const { createApp } = require('./app');
const port = Number(process.env.PORT || 5000);
if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI must be configured in the environment.');
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters.');
mongoose.connect(process.env.MONGODB_URI)
  .then(() => createApp().listen(port, () => console.log(`MarketPulse API listening on port ${port}`)))
  .catch((error) => { console.error('Unable to connect to MongoDB:', error.message); process.exitCode = 1; });
