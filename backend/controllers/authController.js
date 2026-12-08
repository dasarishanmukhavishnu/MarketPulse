const { issueToken, setAuthCookie, clearAuthCookie } = require('../services/authService');
const { USER_ROLES } = require('../models/User');
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 8;
function isValidNewPassword(password) {
  return typeof password === 'string' && Array.from(password).length >= PASSWORD_MIN_LENGTH && Buffer.byteLength(password, 'utf8') <= 72;
}
function invalid(message, errors = []) { return Object.assign(new Error(message), { status: 400, errors }); }
function publicUser(user) {
  if (typeof user.toSafeObject === 'function') return user.toSafeObject();
  const value = user.toObject ? user.toObject() : { ...user };
  delete value.password; delete value.__v; return value;
}
function createAuthController({ UserModel }) {
  return {
    register: async (req, res, next) => {
      try {
        const { name, email, password, role } = req.body || {}; const errors = [];
        if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) errors.push('Name is required and must be at most 100 characters.');
        if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) errors.push('A valid email address is required.');
        if (!isValidNewPassword(password)) errors.push('Password must be at least 8 characters and at most 72 UTF-8 bytes.');
        if (role !== undefined && role !== 'sales_representative') errors.push('Public registration only allows the sales_representative role.');
        if (errors.length) throw invalid('Please correct the registration details.', errors);
        const normalizedEmail = email.trim().toLowerCase();
        if (await UserModel.findOne({ email: normalizedEmail })) throw Object.assign(new Error('An account with this email already exists.'), { status: 409 });
        const user = await UserModel.create({ name: name.trim(), email: normalizedEmail, password, role: 'sales_representative', isActive: true });
        setAuthCookie(res, issueToken(user));
        res.status(201).json({ success: true, message: 'Account created.', data: { user: publicUser(user) } });
      } catch (error) { next(error.code === 11000 ? Object.assign(new Error('An account with this email already exists.'), { status: 409 }) : error); }
    },
    login: async (req, res, next) => {
      try {
        const { email, password } = req.body || {};
        if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim()) || typeof password !== 'string' || !password || Buffer.byteLength(password, 'utf8') > 72) throw invalid('A valid email and password are required.');
        const user = await UserModel.findOne({ email: email.trim().toLowerCase() }).select('+password');
        if (!user || !user.isActive || !(await user.comparePassword(password))) throw Object.assign(new Error('Email or password is incorrect.'), { status: 401 });
        setAuthCookie(res, issueToken(user));
        res.json({ success: true, message: 'Signed in.', data: { user: publicUser(user) } });
      } catch (error) { next(error); }
    },
    logout: (_req, res) => { clearAuthCookie(res); res.json({ success: true, message: 'Signed out.', data: null }); },
    me: (req, res) => res.json({ success: true, message: 'Current user.', data: { user: publicUser(req.user) } }),
  };
}
module.exports = { createAuthController, publicUser, EMAIL_PATTERN, USER_ROLES, PASSWORD_MIN_LENGTH, isValidNewPassword };

