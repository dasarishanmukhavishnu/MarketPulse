const express = require('express');
const { createAuthController } = require('../controllers/authController');
const { createAuthMiddleware } = require('../middleware/authMiddleware');
module.exports = function authRoutes({ UserModel }) {
  const router = express.Router(); const controller = createAuthController({ UserModel }); const { authenticate } = createAuthMiddleware({ UserModel });
  router.post('/register', controller.register); router.post('/login', controller.login); router.post('/logout', controller.logout); router.get('/me', authenticate, controller.me);
  return router;
};
