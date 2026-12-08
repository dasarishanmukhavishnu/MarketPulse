const express = require('express');
const Company = require('../models/Company');
const { createCompanyController } = require('../controllers/companyController');
const { createAuthMiddleware } = require('../middleware/authMiddleware');

module.exports = function companyRoutes({ CompanyModel = Company, UserModel }) {
  const router = express.Router();
  const controller = createCompanyController({ CompanyModel, UserModel });
  const { authenticate, requireRole } = createAuthMiddleware({ UserModel });
  router.use(authenticate);
  router.get('/', controller.list);
  router.post('/', requireRole('admin', 'sales_manager'), controller.create);
  router.get('/:id', controller.getById);
  router.put('/:id', requireRole('admin', 'sales_manager'), controller.update);
  router.patch('/:id/assignment', requireRole('admin', 'sales_manager'), controller.assign);
  router.patch('/:id/archive', requireRole('admin', 'sales_manager'), controller.archive);
  router.patch('/:id/restore', requireRole('admin', 'sales_manager'), controller.restore);
  return router;
};