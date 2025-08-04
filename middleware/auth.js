const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT token
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// Check if user is admin
const adminAuth = async (req, res, next) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Check subscription status
const premiumAuth = async (req, res, next) => {
  try {
    const user = req.user;
    
    if (user.subscription.type === 'premium' && 
        user.subscription.status === 'active' &&
        new Date() < new Date(user.subscription.currentPeriodEnd)) {
      req.isPremium = true;
    } else {
      req.isPremium = false;
    }
    
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Rate limiting for recommendations
const recommendationLimit = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user.canGetRecommendation()) {
      return res.status(429).json({ 
        message: 'Daily recommendation limit reached. Upgrade to premium for unlimited access.',
        upgradeRequired: true
      });
    }
    
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  auth,
  adminAuth,
  premiumAuth,
  recommendationLimit
};
