require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
async function seedAdmin() {
  const { MONGODB_URI, BOOTSTRAP_ADMIN_NAME, BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_PASSWORD } = process.env;
  if (!MONGODB_URI || !BOOTSTRAP_ADMIN_NAME || !BOOTSTRAP_ADMIN_EMAIL || !BOOTSTRAP_ADMIN_PASSWORD) throw new Error('Set MONGODB_URI and BOOTSTRAP_ADMIN_NAME, BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_PASSWORD in .env.');
  await mongoose.connect(MONGODB_URI);
  if (await User.findOne({ role: 'admin', isActive: true })) { console.log('An active admin already exists; no account was created.'); return; }
  const email = BOOTSTRAP_ADMIN_EMAIL.trim().toLowerCase();
  if (await User.findOne({ email })) throw new Error('The bootstrap email already belongs to an account.');
  await User.create({ name: BOOTSTRAP_ADMIN_NAME.trim(), email, password: BOOTSTRAP_ADMIN_PASSWORD, role: 'admin', isActive: true });
  console.log('Bootstrap admin created. Remove the bootstrap variables from the environment after use.');
}
seedAdmin().catch((error) => { console.error(error.message); process.exitCode = 1; }).finally(async () => { if (mongoose.connection.readyState) await mongoose.disconnect(); });

