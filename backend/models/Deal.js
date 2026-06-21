const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema({
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  brand: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  deliverables: [{ type: String }],
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  niche: { type: String },
  status: {
    type: String,
    enum: ['request_sent', 'negotiating', 'pending', 'approved', 'in_progress', 'submitted', 'completed', 'cancelled', 'disputed'],
    default: 'request_sent',
  },
  initiatedBy: { type: String, enum: ['creator', 'brand'] },
  requestMessage: { type: String },
  timeline: { type: Number },
  timelineUnit: { type: String, enum: ['days', 'weeks'], default: 'days' },
  isExclusiveDeal: { type: Boolean, default: false },
  loyaltyBonus: { type: Number, default: 0 },
  statusHistory: [{
    status: String,
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: String,
  }],
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'held', 'released', 'refunded'],
    default: 'unpaid',
  },
  stripePaymentIntentId: { type: String },
  creatorRated: { type: Boolean, default: false },
  brandRated: { type: Boolean, default: false },
  completedAt: { type: Date },
  dueDate: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Deal', dealSchema);
