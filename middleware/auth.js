const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  const secret = process.env.JWT_SECRET;
  if (!process.env.ADMIN_USER?.trim() || !process.env.ADMIN_PASS?.trim() || !secret || secret.trim().length < 32) {
    return res.status(503).json({ success: false, error: 'Admin authentication is not configured.' });
  }
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, error: 'Not authorized to access this route. Token missing.' });
  }

  try {
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user || req.user.role !== 'admin' || req.user.username !== process.env.ADMIN_USER) {
      return res.status(401).json({ success: false, error: 'User no longer exists.' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Invalid or expired token.' });
  }
};

module.exports = { protect };
