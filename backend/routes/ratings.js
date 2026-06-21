const express = require('express');
const { body, validationResult } = require('express-validator');
const Rating = require('../models/Rating');
const Deal = require('../models/Deal');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, [
  body('dealId').notEmpty(),
  body('score').isFloat({ min: 1, max: 5 }),
  body('review').optional().trim(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { dealId, score, review, categories } = req.body;
  const deal = await Deal.findById(dealId);

  if (!deal) return res.status(404).json({ message: 'Deal not found' });
  if (deal.status !== 'completed') return res.status(400).json({ message: 'Can only rate completed deals' });

  const isCreator = deal.creator.toString() === req.user._id.toString();
  const isBrand = deal.brand.toString() === req.user._id.toString();
  if (!isCreator && !isBrand) return res.status(403).json({ message: 'Not authorized' });

  if (isCreator && deal.creatorRated) return res.status(409).json({ message: 'Already rated this deal' });
  if (isBrand && deal.brandRated) return res.status(409).json({ message: 'Already rated this deal' });

  const rateeId = isCreator ? deal.brand : deal.creator;

  const rating = await Rating.create({
    deal: dealId,
    rater: req.user._id,
    ratee: rateeId,
    score,
    review,
    categories,
  });

  await Deal.findByIdAndUpdate(dealId, isCreator ? { creatorRated: true } : { brandRated: true });

  const allRatings = await Rating.find({ ratee: rateeId });
  const avgScore = allRatings.reduce((sum, r) => sum + r.score, 0) / allRatings.length;
  await User.findByIdAndUpdate(rateeId, { rating: Math.round(avgScore * 10) / 10, ratingCount: allRatings.length });

  await User.findByIdAndUpdate(req.user._id, {
    $inc: { 'creatorProfile.loyaltyPoints': 10 },
  });

  res.status(201).json({ rating });
});

router.get('/user/:userId', protect, async (req, res) => {
  const ratings = await Rating.find({ ratee: req.params.userId, isPublic: true })
    .populate('rater', 'firstName lastName profileImage brandProfile.companyName')
    .sort({ createdAt: -1 });

  res.json({ ratings });
});

module.exports = router;
