const { USER_ROLES } = require('../models/User');
const { publicUser, EMAIL_PATTERN, isValidNewPassword } = require('./authController');
const { clearAuthCookie } = require('../services/authService');
const { withAdminMutationLock, ensureNotLastActiveAdmin } = require('../services/userService');
function badRequest(message, errors = []) { return Object.assign(new Error(message), { status: 400, errors }); }
function notFound() { return Object.assign(new Error('User not found.'), { status: 404 }); }
function createUserController({ UserModel }) {
  return {
    getProfile: (req, res) => res.json({ success: true, message: 'Profile retrieved.', data: { user: publicUser(req.user) } }),
    updateProfile: async (req, res, next) => {
      try {
        const { name, email } = req.body || {}; const errors = [];
        if (name !== undefined && (typeof name !== 'string' || !name.trim() || name.trim().length > 100)) errors.push('Name must be non-empty and at most 100 characters.');
        if (email !== undefined && (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim()))) errors.push('A valid email address is required.');
        if (Object.keys(req.body || {}).some((key) => !['name', 'email'].includes(key))) errors.push('Only name and email can be changed in the profile.');
        if (errors.length) throw badRequest('Please correct the profile details.', errors);
        if (email !== undefined) req.user.email = email.trim().toLowerCase();
        if (name !== undefined) req.user.name = name.trim();
        await req.user.save();
        res.json({ success: true, message: 'Profile updated.', data: { user: publicUser(req.user) } });
      } catch (error) { next(error.code === 11000 ? Object.assign(new Error('An account with this email already exists.'), { status: 409 }) : error); }
    },
    changePassword: async (req, res, next) => {
      try {
        const { currentPassword, newPassword } = req.body || {};
        if (typeof currentPassword !== 'string' || !currentPassword || Buffer.byteLength(currentPassword, 'utf8') > 72 || !isValidNewPassword(newPassword)) throw badRequest('Current password is required; the new password must be at least 8 characters and at most 72 UTF-8 bytes.');
        const user = await UserModel.findById(req.user._id).select('+password');
        if (!user || !(await user.comparePassword(currentPassword))) throw Object.assign(new Error('Current password is incorrect.'), { status: 401 });
        user.password = newPassword; await user.save(); clearAuthCookie(res);
        res.json({ success: true, message: 'Password changed. Sign in again with your new password.', data: null });
      } catch (error) { next(error); }
    },
    listAssignableUsers: async (_req, res, next) => {
      try { const users = await UserModel.find({ role: 'sales_representative', isActive: true }).sort({ name: 1, _id: 1 }); res.json({ success: true, message: 'Assignable users retrieved.', data: { users: users.map((user) => ({ _id: user._id, name: user.name, role: user.role })) } }); }
      catch (error) { next(error); }
    },
    listUsers: async (_req, res, next) => {
      try { const users = await UserModel.find().sort({ createdAt: -1 }); res.json({ success: true, message: 'Users retrieved.', data: { users: users.map(publicUser) } }); }
      catch (error) { next(error); }
    },
    createUser: async (req, res, next) => {
      try {
        const { name, email, password, role } = req.body || {}; const errors = [];
        if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) errors.push('Name is required and must be at most 100 characters.');
        if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) errors.push('A valid email address is required.');
        if (!isValidNewPassword(password)) errors.push('Password must be at least 8 characters and at most 72 UTF-8 bytes.');
        if (!USER_ROLES.includes(role)) errors.push('A valid user role is required.');
        if (errors.length) throw badRequest('Please correct the user details.', errors);
        const user = await UserModel.create({ name: name.trim(), email: email.trim().toLowerCase(), password, role, isActive: true });
        res.status(201).json({ success: true, message: 'User created.', data: { user: publicUser(user) } });
      } catch (error) { next(error.code === 11000 ? Object.assign(new Error('An account with this email already exists.'), { status: 409 }) : error); }
    },
    updateUser: async (req, res, next) => {
      try {
        if (!UserModel.isValidId(req.params.id)) throw badRequest('User ID is invalid.');
        const { name, email, role, isActive } = req.body || {}; const errors = []; const allowed = ['name', 'email', 'role', 'isActive'];
        if (!Object.keys(req.body || {}).length || Object.keys(req.body).some((key) => !allowed.includes(key))) errors.push('Provide one or more supported user fields.');
        if (name !== undefined && (typeof name !== 'string' || !name.trim() || name.trim().length > 100)) errors.push('Name must be non-empty and at most 100 characters.');
        if (email !== undefined && (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim()))) errors.push('A valid email address is required.');
        if (role !== undefined && !USER_ROLES.includes(role)) errors.push('A valid user role is required.');
        if (isActive !== undefined && typeof isActive !== 'boolean') errors.push('isActive must be true or false.');
        if (errors.length) throw badRequest('Please correct the user details.', errors);
        const user = await withAdminMutationLock(async () => {
          const current = await UserModel.findById(req.params.id).select('+password'); if (!current) throw notFound();
          await ensureNotLastActiveAdmin(UserModel, current, { role, isActive });
          if (name !== undefined) current.name = name.trim();
          if (email !== undefined) current.email = email.trim().toLowerCase();
          if (role !== undefined) current.role = role;
          if (isActive !== undefined) current.isActive = isActive;
          await current.save(); return current;
        });
        res.json({ success: true, message: 'User updated.', data: { user: publicUser(user) } });
      } catch (error) { next(error.code === 11000 ? Object.assign(new Error('An account with this email already exists.'), { status: 409 }) : error); }
    },
  };
}
module.exports = { createUserController };

