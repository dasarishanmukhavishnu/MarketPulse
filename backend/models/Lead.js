const mongoose = require('mongoose');
const LEAD_STAGES = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Converted', 'Lost'];
const leadSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 150 },
  source: { type: String, trim: true, maxlength: 100 },
  stage: { type: String, enum: LEAD_STAGES, default: 'New', required: true },
  opportunityValue: { type: Number, min: 0 },
  description: { type: String, trim: true, maxlength: 4000 },
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  contact: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', default: null },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true, strict: 'throw' });
leadSchema.index({ assignedTo: 1, stage: 1, createdAt: -1 });
leadSchema.index({ company: 1, createdAt: -1 });
leadSchema.statics.isValidId = (id) => mongoose.Types.ObjectId.isValid(id);
const Lead = mongoose.models.Lead || mongoose.model('Lead', leadSchema);
module.exports = Lead;
module.exports.LEAD_STAGES = LEAD_STAGES;
