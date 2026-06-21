const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: [
      'new_match', 'match_accepted', 'match_rejected',
      'deal_request', 'deal_approved', 'deal_completed', 'deal_cancelled',
      'new_message', 'new_rating', 'dispute_update',
      'payment_received', 'subscription_reminder', 'exclusive_deal',
      'loyalty_reward',
    ],
    required: true,
  },
  title: { type: String, required: true },
  body: { type: String, required: true },
  data: { type: mongoose.Schema.Types.Mixed },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
