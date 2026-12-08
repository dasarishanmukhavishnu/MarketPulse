const express = require('express');
const Lead = require('../models/Lead');
const Contact = require('../models/Contact');
const Company = require('../models/Company');
const User = require('../models/User');
const { createLeadService } = require('../services/leadService');
const { createRelationshipController } = require('../controllers/relationshipController');
const { createAuthMiddleware } = require('../middleware/authMiddleware');
module.exports = function leadRoutes({ LeadModel=Lead, ContactModel=Contact, CompanyModel=Company, UserModel=User }) {
  const router=express.Router(); const {authenticate}=createAuthMiddleware({UserModel});
  const controller=createRelationshipController(createLeadService({Model:LeadModel,CompanyModel,UserModel,ContactModel}),'Lead');
  router.use(authenticate); router.get('/',controller.list); router.post('/',controller.create); router.get('/:id',controller.get); router.put('/:id',controller.update); return router;
};
