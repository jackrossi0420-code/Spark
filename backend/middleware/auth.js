const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized, no token' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) return res.status(401).json({ message: 'User not found' });
    if (user.isSuspended) return res.status(403).json({ message: 'Account suspended' });

    user.lastActive = new Date();
    await user.save({ validateBeforeSave: false });

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.userType)) {
    return res.status(403).json({ message: 'Access denied for your role' });
  }
  next();
};

const requireSubscription = async (req, res, next) => {
  if (req.user.userType === 'brand' || req.user.userType === 'admin') return next();
  const validStatuses = ['trialing', 'active'];
  if (!validStatuses.includes(req.user.subscriptionStatus)) {
    return res.status(403).json({ message: 'Active subscription required', code: 'SUBSCRIPTION_REQUIRED' });
  }
  next();
};

module.exports = { protect, requireRole, requireSubscription };
