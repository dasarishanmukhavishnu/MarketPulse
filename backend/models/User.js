const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const USER_ROLES = ['admin', 'sales_manager', 'sales_representative', 'marketing_manager'];
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, required: true, enum: USER_ROLES, default: 'sales_representative' },
  isActive: { type: Boolean, required: true, default: true },
}, { timestamps: true, strict: 'throw' });
userSchema.pre('save', async function hashPassword() {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12);
});
userSchema.methods.comparePassword = function comparePassword(candidate) { return bcrypt.compare(candidate, this.password); };
userSchema.methods.toSafeObject = function toSafeObject() {
  const value = this.toObject(); delete value.password; delete value.__v; return value;
};
userSchema.statics.isValidId = (id) => mongoose.Types.ObjectId.isValid(id);
const User = mongoose.models.User || mongoose.model('User', userSchema);
module.exports = User;
module.exports.USER_ROLES = USER_ROLES;
