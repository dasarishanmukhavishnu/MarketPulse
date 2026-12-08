const express = require('express');
const Contact = require('../models/Contact');
const Company = require('../models/Company');
const User = require('../models/User');
const { createContactService } = require('../services/contactService');
const { createRelationshipController } = require('../controllers/relationshipController');
const { createAuthMiddleware } = require('../middleware/authMiddleware');
module.exports = function contactRoutes({ ContactModel=Contact, CompanyModel=Company, UserModel=User }) {
  const router=express.Router(); const {authenticate}=createAuthMiddleware({UserModel});
  const controller=createRelationshipController(createContactService({Model:ContactModel,CompanyModel,UserModel,ContactModel}),'Contact');
  router.use(authenticate); router.get('/',controller.list); router.post('/',controller.create); router.get('/:id',controller.get); router.put('/:id',controller.update); return router;
};
