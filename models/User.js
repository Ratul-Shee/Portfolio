const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  adminConfigPasswordHash: { type: String, select: false },
  role: { type: String, default: 'admin' }
}, { timestamps: true });

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

UserSchema.methods.getSignedJwtToken = function () {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 32) throw new Error('JWT secret is not configured.');
  return jwt.sign(
    { id: this._id, username: this.username, role: this.role },
    secret,
    { expiresIn: '30d' }
  );
};

module.exports = mongoose.model('User', UserSchema);
