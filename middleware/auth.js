const jwt = require('jsonwebtoken');
const User = require('../models/user');

const authMiddleware = async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return res.redirect('/auth/login');

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_here');

    // Fetch user by ID from token payload
    const user = await User.findById(decoded.id);
    if (!user) return res.redirect('/auth/login');

    req.user = user; // Attach full user object
    next();
  } catch (err) {
    console.error('JWT verification error:', err.message);
    return res.redirect('/auth/login');
  }
};

// Middleware to restrict access to admins only
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).send('Access denied.');
  }
  next();
};

module.exports = { authMiddleware, adminOnly };