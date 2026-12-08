const mongoose = require('mongoose');
const contactSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true, maxlength: 80 },
  lastName: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  phone: { type: String, trim: true, maxlength: 40 },
  designation: { type: String, trim: true, maxlength: 120 },
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true, strict: 'throw' });
contactSchema.index({ company: 1, lastName: 1, firstName: 1 });
contactSchema.index({ email: 1 });
contactSchema.statics.isValidId = (id) => mongoose.Types.ObjectId.isValid(id);
module.exports = mongoose.models.Contact || mongoose.model('Contact', contactSchema);
