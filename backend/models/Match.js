const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  brand: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  score: { type: Number, default: 0 },
  scoreBreakdown: {
    nicheMatch: { type: Number, default: 0 },
    audienceSize: { type: Number, default: 0 },
    engagementRate: { type: Number, default: 0 },
    ratingBonus: { type: Number, default: 0 },
  },
  creatorStatus: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'ignored'],
    default: 'pending',
  },
  brandStatus: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'ignored'],
    default: 'pending',
  },
  isAlgorithmGenerated: { type: Boolean, default: true },
  chatRoomId: { type: String },
  lastInteraction: { type: Date, default: Date.now },
}, { timestamps: true });

matchSchema.index({ creator: 1, brand: 1 }, { unique: true });

module.exports = mongoose.model('Match', matchSchema);
