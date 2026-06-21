const express = require('express');
const User = require('../models/User');
const Deal = require('../models/Deal');
const Dispute = require('../models/Dispute');
const { protect, requireRole } = require('../middleware/auth');
const { stripe } = require('../config/stripe');

const router = express.Router();

router.use(protect, requireRole('admin'));

router.get('/stats', async (req, res) => {
  const [
    totalUsers, activeCreators, activeBrands,
    totalDeals, completedDeals, openDisputes,
    totalRevenue,
  ] = await Promise.all([
    User.countDocuments({ userType: { $ne: 'admin' } }),
    User.countDocuments({ userType: 'creator', isActive: true }),
    User.countDocuments({ userType: 'brand', isActive: true }),
    Deal.countDocuments(),
    Deal.countDocuments({ status: 'completed' }),
    Dispute.countDocuments({ status: { $in: ['open', 'under_review'] } }),
    Deal.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
  ]);

  res.json({
    totalUsers,
    activeCreators,
    activeBrands,
    totalDeals,
    completedDeals,
    openDisputes,
    totalRevenue: totalRevenue[0]?.total || 0,
  });
});

router.get('/users', async (req, res) => {
  const { userType, status, page = 1, limit = 20, search } = req.query;
  const filter = {};
  if (userType) filter.userType = userType;
  if (status === 'suspended') filter.isSuspended = true;
  if (status === 'active') filter.isSuspended = false;
  if (search) {
    filter.$or = [
      { email: { $regex: search, $options: 'i' } },
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(filter).select('-password -fcmTokens').skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    User.countDocuments(filter),
  ]);

  res.json({ users, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

router.put('/users/:id/suspend', async (req, res) => {
  const { reason } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { isSuspended: true }, { new: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user: user.toPublicProfile(), message: 'User suspended' });
});

router.put('/users/:id/unsuspend', async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isSuspended: false }, { new: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user: user.toPublicProfile(), message: 'User unsuspended' });
});

router.get('/disputes', async (req, res) => {
  const { status, priority, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const skip = (Number(page) - 1) * Number(limit);
  const [disputes, total] = await Promise.all([
    Dispute.find(filter)
      .populate('deal', 'title amount')
      .populate('submittedBy', 'firstName lastName email')
      .populate('againstUser', 'firstName lastName email brandProfile.companyName')
      .skip(skip)
      .limit(Number(limit))
      .sort({ priority: -1, createdAt: 1 }),
    Dispute.countDocuments(filter),
  ]);

  res.json({ disputes, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

router.put('/disputes/:id/priority', async (req, res) => {
  const { priority } = req.body;
  if (!['low', 'medium', 'high'].includes(priority)) {
    return res.status(400).json({ message: 'Invalid priority' });
  }
  const dispute = await Dispute.findByIdAndUpdate(req.params.id, { priority }, { new: true });
  res.json({ dispute });
});

router.put('/disputes/:id/status', async (req, res) => {
  const { status, adminNotes } = req.body;
  const dispute = await Dispute.findByIdAndUpdate(req.params.id,
    { status, adminNotes, resolvedBy: req.user._id, resolvedAt: new Date() },
    { new: true }
  );
  res.json({ dispute });
});

router.get('/deals', async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [deals, total] = await Promise.all([
    Deal.find(filter)
      .populate('creator', 'firstName lastName email')
      .populate('brand', 'brandProfile.companyName email')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 }),
    Deal.countDocuments(filter),
  ]);

  res.json({ deals, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

router.post('/exclusive-deals', async (req, res) => {
  const { targetNiche, title, description, bonusAmount, expiresAt } = req.body;
  const creators = await User.find({
    userType: 'creator',
    isActive: true,
    subscriptionStatus: { $in: ['trialing', 'active'] },
    ...(targetNiche && { 'creatorProfile.niche': targetNiche }),
  }).select('_id');

  res.json({ message: `Exclusive deal broadcast to ${creators.length} creators`, recipientCount: creators.length });
});

module.exports = router;
