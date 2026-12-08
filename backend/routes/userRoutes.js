const express = require('express');
const { createUserController } = require('../controllers/userController');
const { createAuthMiddleware } = require('../middleware/authMiddleware');
module.exports = function userRoutes({ UserModel }) {
  const router = express.Router(); const controller = createUserController({ UserModel }); const { authenticate, requireRole } = createAuthMiddleware({ UserModel });
  router.use(authenticate);
  router.get('/me', controller.getProfile); router.put('/me', controller.updateProfile); router.patch('/me/password', controller.changePassword);
  router.get('/assignable', requireRole('admin', 'sales_manager'), controller.listAssignableUsers);
  router.get('/', requireRole('admin'), controller.listUsers); router.post('/', requireRole('admin'), controller.createUser);
  router.patch('/:id', requireRole('admin'), controller.updateUser);
  return router;
};

