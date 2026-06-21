const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  deal: { type: mongoose.Schema.Types.ObjectId, ref: 'Deal', required: true },
  rater: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ratee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  score: { type: Number, required: true, min: 1, max: 5 },
  review: { type: String, maxlength: 500 },
  categories: {
    communication: { type: Number, min: 1, max: 5 },
    professionalism: { type: Number, min: 1, max: 5 },
    deliverables: { type: Number, min: 1, max: 5 },
    timeliness: { type: Number, min: 1, max: 5 },
  },
  isPublic: { type: Boolean, default: true },
}, { timestamps: true });

ratingSchema.index({ deal: 1, rater: 1 }, { unique: true });

module.exports = mongoose.model('Rating', ratingSchema);
