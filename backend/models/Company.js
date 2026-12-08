const mongoose = require('mongoose');

const COMPANY_SIZES = ['Small', 'Medium', 'Large'];
const COMPANY_STATUSES = ['Prospect', 'Customer', 'Inactive'];
const INTENT_CLASSIFICATIONS = ['Low Intent', 'Medium Intent', 'High Intent'];

const locationSchema = new mongoose.Schema({
  city: { type: String, trim: true },
  state: { type: String, trim: true },
  country: { type: String, trim: true },
}, { _id: false, strict: 'throw' });

const companySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 150 },
  website: {
    type: String,
    trim: true,
    validate: {
      validator(value) {
        if (!value) return true;
        try {
          const parsed = new URL(value);
          return ['http:', 'https:'].includes(parsed.protocol) && Boolean(parsed.hostname);
        } catch {
          return false;
        }
      },
      message: 'Website must be a valid HTTP or HTTPS URL.',
    },
  },
  industry: { type: String, trim: true },
  location: { type: locationSchema, default: () => ({}) },
  employeeCount: { type: Number, min: 0, validate: Number.isInteger },
  annualRevenue: { type: Number, min: 0 },
  companySize: { type: String, required: true, enum: COMPANY_SIZES },
  status: { type: String, required: true, enum: COMPANY_STATUSES, default: 'Prospect' },
  intentScore: { type: Number, min: 0, max: 100, default: 0 },
  intentClassification: { type: String, required: true, enum: INTENT_CLASSIFICATIONS, default: 'Low Intent' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
  isArchived: { type: Boolean, required: true, default: false },
  archivedAt: { type: Date, default: null },
}, { timestamps: true, strict: 'throw' });

companySchema.pre('validate', function deriveIntentClassification() {
  if (this.intentScore < 40) this.intentClassification = 'Low Intent';
  else if (this.intentScore < 70) this.intentClassification = 'Medium Intent';
  else this.intentClassification = 'High Intent';
});

companySchema.index({ isArchived: 1, createdAt: -1, _id: -1 });
companySchema.index({ assignedTo: 1, isArchived: 1, createdAt: -1, _id: -1 });
companySchema.statics.isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const Company = mongoose.models.Company || mongoose.model('Company', companySchema);
module.exports = Company;
module.exports.COMPANY_SIZES = COMPANY_SIZES;
module.exports.COMPANY_STATUSES = COMPANY_STATUSES;
module.exports.INTENT_CLASSIFICATIONS = INTENT_CLASSIFICATIONS;