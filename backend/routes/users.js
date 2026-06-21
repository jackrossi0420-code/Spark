const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect, requireSubscription } = require('../middleware/auth');

const router = express.Router();

router.get('/creators', protect, async (req, res) => {
  const { niche, minFollowers, maxFollowers, page = 1, limit = 20, search } = req.query;

  const filter = {
    userType: 'creator',
    isActive: true,
    isSuspended: false,
    onboardingCompleted: true,
    subscriptionStatus: { $in: ['trialing', 'active'] },
  };

  if (niche) filter['creatorProfile.niche'] = niche;
  if (minFollowers) filter['creatorProfile.followerCount'] = { $gte: Number(minFollowers) };
  if (maxFollowers) {
    filter['creatorProfile.followerCount'] = {
      ...filter['creatorProfile.followerCount'],
      $lte: Number(maxFollowers),
    };
  }
  if (search) {
    filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { 'creatorProfile.instagramHandle': { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [creators, total] = await Promise.all([
    User.find(filter)
      .select('firstName lastName profileImage creatorProfile rating ratingCount')
      .skip(skip)
      .limit(Number(limit))
      .sort({ 'creatorProfile.followerCount': -1 }),
    User.countDocuments(filter),
  ]);

  res.json({ creators, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

router.get('/brands', protect, requireSubscription, async (req, res) => {
  const { niche, page = 1, limit = 20, search } = req.query;

  const filter = {
    userType: 'brand',
    isActive: true,
    isSuspended: false,
    onboardingCompleted: true,
  };

  if (niche) filter['brandProfile.targetNiches'] = niche;
  if (search) {
    filter.$or = [
      { 'brandProfile.companyName': { $regex: search, $options: 'i' } },
      { 'brandProfile.industry': { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [brands, total] = await Promise.all([
    User.find(filter)
      .select('brandProfile rating ratingCount')
      .skip(skip)
      .limit(Number(limit))
      .sort({ rating: -1 }),
    User.countDocuments(filter),
  ]);

  res.json({ brands, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

router.get('/:id/profile', protect, async (req, res) => {
  const user = await User.findById(req.params.id).select('-password -fcmTokens -stripeCustomerId');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user });
});

router.put('/profile', protect, [
  body('firstName').optional().trim().notEmpty(),
  body('lastName').optional().trim().notEmpty(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const user = await User.findById(req.user._id);
  const allowedFields = ['firstName', 'lastName', 'profileImage'];
  allowedFields.forEach(field => { if (req.body[field] !== undefined) user[field] = req.body[field]; });

  if (user.userType === 'creator' && req.body.creatorProfile) {
    const cp = req.body.creatorProfile;
    const allowed = ['instagramHandle', 'instagramUrl', 'followerCount', 'niche', 'bio', 'averageViews', 'engagementRate'];
    allowed.forEach(f => { if (cp[f] !== undefined) user.creatorProfile[f] = cp[f]; });
  }

  if (user.userType === 'brand' && req.body.brandProfile) {
    const bp = req.body.brandProfile;
    const allowed = ['description', 'logo', 'targetNiches', 'blockedCategories', 'industry'];
    allowed.forEach(f => { if (bp[f] !== undefined) user.brandProfile[f] = bp[f]; });
  }

  await user.save();
  res.json({ user: user.toPublicProfile() });
});

router.post('/fcm-token', protect, async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ message: 'Token required' });

  await User.findByIdAndUpdate(req.user._id, { $addToSet: { fcmTokens: token } });
  res.json({ message: 'FCM token registered' });
});

module.exports = router;
