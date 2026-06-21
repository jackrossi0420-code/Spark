const express = require('express');
const Match = require('../models/Match');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Chat rooms are managed in Firebase Realtime Database.
// These endpoints handle room authorization and metadata only.

router.get('/rooms', protect, async (req, res) => {
  const isCreator = req.user.userType === 'creator';
  const filter = isCreator
    ? { creator: req.user._id, creatorStatus: 'accepted', chatRoomId: { $exists: true, $ne: null } }
    : { brand: req.user._id, chatRoomId: { $exists: true, $ne: null } };

  const matches = await Match.find(filter)
    .populate(isCreator ? 'brand' : 'creator', 'firstName lastName profileImage brandProfile.companyName')
    .select('chatRoomId lastInteraction')
    .sort({ lastInteraction: -1 });

  res.json({ rooms: matches });
});

router.get('/rooms/:roomId/authorize', protect, async (req, res) => {
  const { roomId } = req.params;
  const match = await Match.findOne({ chatRoomId: roomId });

  if (!match) return res.status(404).json({ message: 'Chat room not found' });

  const isParticipant = match.creator.toString() === req.user._id.toString()
    || match.brand.toString() === req.user._id.toString();

  if (!isParticipant) return res.status(403).json({ message: 'Not authorized for this chat' });

  res.json({ authorized: true, roomId, matchId: match._id });
});

router.post('/rooms/:roomId/read', protect, async (req, res) => {
  await Match.findOneAndUpdate({ chatRoomId: req.params.roomId }, { lastInteraction: new Date() });
  res.json({ message: 'Marked as read' });
});

module.exports = router;
