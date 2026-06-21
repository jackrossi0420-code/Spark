const express = require('express');
const Match = require('../models/Match');
const { protect, requireSubscription } = require('../middleware/auth');
const { generateMatchesForCreator, generateMatchesForBrand } = require('../services/matchingAlgorithm');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

router.get('/', protect, requireSubscription, async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const isCreator = req.user.userType === 'creator';

  const filter = isCreator ? { creator: req.user._id } : { brand: req.user._id };

  if (status === 'pending') {
    filter[isCreator ? 'creatorStatus' : 'brandStatus'] = 'pending';
  } else if (status === 'accepted') {
    filter[isCreator ? 'creatorStatus' : 'brandStatus'] = 'accepted';
  }

  const skip = (Number(page) - 1) * Number(limit);
  const populateField = isCreator ? 'brand' : 'creator';
  const selectFields = isCreator
    ? 'brandProfile.companyName brandProfile.logo brandProfile.industry rating ratingCount'
    : 'firstName lastName profileImage creatorProfile.niche creatorProfile.followerCount creatorProfile.instagramHandle rating ratingCount';

  const [matches, total] = await Promise.all([
    Match.find(filter)
      .populate(populateField, selectFields)
      .skip(skip)
      .limit(Number(limit))
      .sort({ score: -1, createdAt: -1 }),
    Match.countDocuments(filter),
  ]);

  res.json({ matches, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

router.post('/refresh', protect, requireSubscription, async (req, res) => {
  let matches;
  if (req.user.userType === 'creator') {
    matches = await generateMatchesForCreator(req.user._id);
  } else {
    matches = await generateMatchesForBrand(req.user._id);
  }
  res.json({ matches, message: 'Matches refreshed' });
});

router.post('/:id/respond', protect, requireSubscription, async (req, res) => {
  const { action } = req.body;
  if (!['accepted', 'rejected', 'ignored'].includes(action)) {
    return res.status(400).json({ message: 'Invalid action' });
  }

  const match = await Match.findById(req.params.id);
  if (!match) return res.status(404).json({ message: 'Match not found' });

  const isCreator = req.user.userType === 'creator';
  const isAuthorized = isCreator
    ? match.creator.toString() === req.user._id.toString()
    : match.brand.toString() === req.user._id.toString();

  if (!isAuthorized) return res.status(403).json({ message: 'Not authorized' });

  if (isCreator) match.creatorStatus = action;
  else match.brandStatus = action;

  if (action === 'accepted' && !match.chatRoomId) {
    match.chatRoomId = uuidv4();
  }

  match.lastInteraction = new Date();
  await match.save();

  res.json({ match, message: `Match ${action}` });
});

router.post('/request', protect, requireSubscription, async (req, res) => {
  const { targetUserId } = req.body;
  const isCreator = req.user.userType === 'creator';

  const matchData = isCreator
    ? { creator: req.user._id, brand: targetUserId, creatorStatus: 'accepted', brandStatus: 'pending', isAlgorithmGenerated: false }
    : { creator: targetUserId, brand: req.user._id, brandStatus: 'accepted', creatorStatus: 'pending', isAlgorithmGenerated: false };

  const existing = await Match.findOne(isCreator
    ? { creator: req.user._id, brand: targetUserId }
    : { creator: targetUserId, brand: req.user._id }
  );

  if (existing) return res.status(409).json({ message: 'Match already exists', match: existing });

  const match = await Match.create({ ...matchData, chatRoomId: uuidv4() });
  res.status(201).json({ match, message: 'Connection request sent' });
});

module.exports = router;
