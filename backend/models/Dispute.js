const mongoose = require('mongoose');

const disputeSchema = new mongoose.Schema({
  deal: { type: mongoose.Schema.Types.ObjectId, ref: 'Deal', required: true },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  againstUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['payment_not_received', 'content_not_delivered', 'quality_issue', 'fraud', 'breach_of_terms', 'other'],
    required: true,
  },
  title: { type: String, required: true },
  description: { type: String, required: true, maxlength: 2000 },
  evidence: [{ url: String, type: String, description: String }],
  status: {
    type: String,
    enum: ['open', 'under_review', 'resolved_creator', 'resolved_brand', 'resolved_mutual', 'closed'],
    default: 'open',
  },
  adminNotes: { type: String },
  resolution: { type: String },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt: { type: Date },
  refundAmount: { type: Number, default: 0 },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
}, { timestamps: true });

module.exports = mongoose.model('Dispute', disputeSchema);
