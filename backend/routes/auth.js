const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { generateMatchesForCreator, generateMatchesForBrand } = require('../services/matchingAlgorithm');

const router = express.Router();

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

const validateRegistration = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('firstName').trim().notEmpty(),
  body('lastName').trim().notEmpty(),
  body('userType').isIn(['creator', 'brand']),
  body('agreedToTerms').equals('true').withMessage('Must agree to terms of service'),
  body('agreedToPrivacy').equals('true').withMessage('Must agree to privacy policy'),
];

router.post('/register', validateRegistration, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password, firstName, lastName, userType, agreedToTerms, agreedToPrivacy } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ message: 'Email already registered' });

  const userData = {
    email, password, firstName, lastName, userType,
    agreedToTerms: agreedToTerms === 'true',
    agreedToPrivacy: agreedToPrivacy === 'true',
    agreedAt: new Date(),
  };

  if (userType === 'brand') {
    if (!req.body.companyName || !req.body.website) {
      return res.status(400).json({ message: 'Company name and website are required for brands' });
    }
    userData.brandProfile = { companyName: req.body.companyName, website: req.body.website };
  } else {
    userData.creatorProfile = {};
  }

  const user = await User.create(userData);
  const token = signToken(user._id);

  res.status(201).json({ token, user: user.toPublicProfile() });
});

router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  if (!user.isActive) return res.status(403).json({ message: 'Account deactivated' });
  if (user.isSuspended) return res.status(403).json({ message: 'Account suspended. Contact support.' });

  const token = signToken(user._id);
  res.json({ token, user: user.toPublicProfile() });
});

router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user.toPublicProfile() });
});

router.post('/complete-onboarding', protect, async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user.userType === 'creator') {
    const { instagramHandle, instagramUrl, followerCount, niche, bio, engagementRate } = req.body;
    user.creatorProfile = { ...user.creatorProfile?.toObject(), instagramHandle, instagramUrl, followerCount, niche, bio, engagementRate };
  } else if (user.userType === 'brand') {
    const { industry, description, targetNiches, blockedCategories } = req.body;
    user.brandProfile = { ...user.brandProfile?.toObject(), industry, description, targetNiches, blockedCategories };
  }

  user.onboardingCompleted = true;
  await user.save();

  if (user.userType === 'creator') await generateMatchesForCreator(user._id);
  if (user.userType === 'brand') await generateMatchesForBrand(user._id);

  res.json({ user: user.toPublicProfile(), message: 'Onboarding complete' });
});

router.post('/refresh-token', protect, (req, res) => {
  const token = signToken(req.user._id);
  res.json({ token });
});

module.exports = router;
