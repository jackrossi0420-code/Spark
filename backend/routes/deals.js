const express = require('express');
const { body, validationResult } = require('express-validator');
const Deal = require('../models/Deal');
const Match = require('../models/Match');
const User = require('../models/User');
const { protect, requireSubscription } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const isCreator = req.user.userType === 'creator';

  const filter = isCreator ? { creator: req.user._id } : { brand: req.user._id };
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [deals, total] = await Promise.all([
    Deal.find(filter)
      .populate(isCreator ? 'brand' : 'creator', 'firstName lastName brandProfile.companyName profileImage')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 }),
    Deal.countDocuments(filter),
  ]);

  res.json({ deals, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

router.get('/earnings', protect, async (req, res) => {
  if (req.user.userType !== 'creator') return res.status(403).json({ message: 'Creators only' });

  const deals = await Deal.find({ creator: req.user._id, status: 'completed' })
    .populate('brand', 'brandProfile.companyName')
    .sort({ completedAt: -1 });

  const totalEarnings = deals.reduce((sum, d) => sum + d.amount, 0);
  const monthlyEarnings = {};

  deals.forEach(deal => {
    const month = new Date(deal.completedAt).toISOString().slice(0, 7);
    monthlyEarnings[month] = (monthlyEarnings[month] || 0) + deal.amount;
  });

  res.json({ deals, totalEarnings, monthlyEarnings, completedDeals: deals.length });
});

router.get('/analytics', protect, async (req, res) => {
  if (req.user.userType !== 'brand') return res.status(403).json({ message: 'Brands only' });

  const deals = await Deal.find({ brand: req.user._id })
    .populate('creator', 'firstName lastName creatorProfile.followerCount creatorProfile.engagementRate profileImage')
    .sort({ createdAt: -1 });

  const completed = deals.filter(d => d.status === 'completed');
  const totalSpent = completed.reduce((sum, d) => sum + d.amount, 0);
  const totalReach = completed.reduce((sum, d) => sum + (d.creator?.creatorProfile?.followerCount || 0), 0);
  const avgEngagement = completed.length
    ? completed.reduce((sum, d) => sum + (d.creator?.creatorProfile?.engagementRate || 0), 0) / completed.length
    : 0;

  res.json({ deals, totalSpent, totalReach, avgEngagement, completedCampaigns: completed.length });
});

router.get('/:id', protect, async (req, res) => {
  const deal = await Deal.findById(req.params.id)
    .populate('creator', 'firstName lastName profileImage creatorProfile')
    .populate('brand', 'brandProfile');

  if (!deal) return res.status(404).json({ message: 'Deal not found' });

  const isParty = deal.creator._id.toString() === req.user._id.toString()
    || deal.brand._id.toString() === req.user._id.toString()
    || req.user.userType === 'admin';

  if (!isParty) return res.status(403).json({ message: 'Not authorized' });
  res.json({ deal });
});

router.post('/', protect, requireSubscription, [
  body('brandId').notEmpty(),
  body('title').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('amount').isFloat({ min: 1 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  if (req.user.userType !== 'creator') {
    return res.status(403).json({ message: 'Only creators can initiate deal requests' });
  }

  const { brandId, title, description, amount, deliverables, timeline, timelineUnit, requestMessage } = req.body;

  const brand = await User.findById(brandId);
  if (!brand || brand.userType !== 'brand') return res.status(404).json({ message: 'Brand not found' });

  const match = await Match.findOne({ creator: req.user._id, brand: brandId });
  if (!match || match.creatorStatus !== 'accepted') {
    return res.status(403).json({ message: 'You must connect with this brand first' });
  }

  const deal = await Deal.create({
    creator: req.user._id,
    brand: brandId,
    title,
    description,
    amount,
    deliverables: deliverables || [],
    timeline,
    timelineUnit,
    requestMessage,
    initiatedBy: 'creator',
    status: 'request_sent',
    statusHistory: [{ status: 'request_sent', changedBy: req.user._id }],
  });

  res.status(201).json({ deal });
});

router.put('/:id/status', protect, async (req, res) => {
  const { status, note } = req.body;
  const deal = await Deal.findById(req.params.id);
  if (!deal) return res.status(404).json({ message: 'Deal not found' });

  const isCreator = deal.creator.toString() === req.user._id.toString();
  const isBrand = deal.brand.toString() === req.user._id.toString();

  if (!isCreator && !isBrand) return res.status(403).json({ message: 'Not authorized' });

  const validTransitions = {
    creator: { request_sent: [], negotiating: ['pending'], pending: [], in_progress: ['submitted'], disputed: [] },
    brand: { request_sent: ['negotiating', 'cancelled'], negotiating: ['pending', 'cancelled'], pending: ['approved', 'cancelled'], approved: ['in_progress', 'cancelled'], submitted: ['completed', 'in_progress'], disputed: [] },
  };

  const role = isCreator ? 'creator' : 'brand';
  if (!validTransitions[role]?.[deal.status]?.includes(status)) {
    return res.status(400).json({ message: `Cannot transition from ${deal.status} to ${status}` });
  }

  deal.status = status;
  deal.statusHistory.push({ status, changedBy: req.user._id, note });
  if (status === 'completed') {
    deal.completedAt = new Date();
    await User.findByIdAndUpdate(deal.creator, { $inc: { 'creatorProfile.totalEarnings': deal.amount, 'creatorProfile.completedDeals': 1 } });
    await User.findByIdAndUpdate(deal.brand, { $inc: { 'brandProfile.totalCampaigns': 1 } });
  }

  await deal.save();
  res.json({ deal });
});

module.exports = router;
