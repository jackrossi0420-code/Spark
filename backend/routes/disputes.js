const express = require('express');
const { body, validationResult } = require('express-validator');
const Dispute = require('../models/Dispute');
const Deal = require('../models/Deal');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, [
  body('dealId').notEmpty(),
  body('type').isIn(['payment_not_received', 'content_not_delivered', 'quality_issue', 'fraud', 'breach_of_terms', 'other']),
  body('title').trim().notEmpty(),
  body('description').trim().isLength({ min: 50 }).withMessage('Provide at least 50 characters of description'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { dealId, type, title, description, evidence } = req.body;
  const deal = await Deal.findById(dealId);
  if (!deal) return res.status(404).json({ message: 'Deal not found' });

  const isParty = deal.creator.toString() === req.user._id.toString()
    || deal.brand.toString() === req.user._id.toString();
  if (!isParty) return res.status(403).json({ message: 'Not authorized' });

  const existing = await Dispute.findOne({ deal: dealId, submittedBy: req.user._id, status: { $nin: ['resolved_creator', 'resolved_brand', 'resolved_mutual', 'closed'] } });
  if (existing) return res.status(409).json({ message: 'You already have an open dispute for this deal' });

  const againstUser = deal.creator.toString() === req.user._id.toString() ? deal.brand : deal.creator;

  const dispute = await Dispute.create({
    deal: dealId,
    submittedBy: req.user._id,
    againstUser,
    type,
    title,
    description,
    evidence: evidence || [],
  });

  await Deal.findByIdAndUpdate(dealId, { status: 'disputed' });

  res.status(201).json({ dispute });
});

router.get('/', protect, async (req, res) => {
  const filter = req.user.userType === 'admin'
    ? {}
    : { $or: [{ submittedBy: req.user._id }, { againstUser: req.user._id }] };

  const disputes = await Dispute.find(filter)
    .populate('deal', 'title amount')
    .populate('submittedBy', 'firstName lastName')
    .populate('againstUser', 'firstName lastName brandProfile.companyName')
    .sort({ createdAt: -1 });

  res.json({ disputes });
});

router.get('/:id', protect, async (req, res) => {
  const dispute = await Dispute.findById(req.params.id)
    .populate('deal')
    .populate('submittedBy', 'firstName lastName profileImage')
    .populate('againstUser', 'firstName lastName brandProfile.companyName profileImage');

  if (!dispute) return res.status(404).json({ message: 'Dispute not found' });

  const isAuthorized = req.user.userType === 'admin'
    || dispute.submittedBy._id.toString() === req.user._id.toString()
    || dispute.againstUser._id.toString() === req.user._id.toString();

  if (!isAuthorized) return res.status(403).json({ message: 'Not authorized' });
  res.json({ dispute });
});

router.put('/:id/resolve', protect, requireRole('admin'), async (req, res) => {
  const { status, resolution, adminNotes, refundAmount } = req.body;
  const validStatuses = ['resolved_creator', 'resolved_brand', 'resolved_mutual', 'closed'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid resolution status' });
  }

  const dispute = await Dispute.findByIdAndUpdate(req.params.id, {
    status,
    resolution,
    adminNotes,
    refundAmount: refundAmount || 0,
    resolvedBy: req.user._id,
    resolvedAt: new Date(),
  }, { new: true });

  if (!dispute) return res.status(404).json({ message: 'Dispute not found' });
  res.json({ dispute });
});

module.exports = router;
