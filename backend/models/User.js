const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const creatorProfileSchema = new mongoose.Schema({
  instagramHandle: { type: String },
  instagramUrl: { type: String },
  followerCount: { type: Number, default: 0 },
  niche: { type: String, enum: ['fashion', 'beauty', 'fitness', 'food', 'travel', 'tech', 'gaming', 'lifestyle', 'parenting', 'finance', 'education', 'entertainment', 'sports', 'music', 'other'] },
  bio: { type: String, maxlength: 500 },
  portfolio: [{ type: String }],
  averageViews: { type: Number, default: 0 },
  engagementRate: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  completedDeals: { type: Number, default: 0 },
  loyaltyPoints: { type: Number, default: 0 },
});

const brandProfileSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  website: { type: String, required: true },
  industry: { type: String },
  description: { type: String, maxlength: 500 },
  logo: { type: String },
  targetNiches: [{ type: String }],
  blockedCategories: [{ type: String }],
  totalCampaigns: { type: Number, default: 0 },
  totalReach: { type: Number, default: 0 },
  activeDeals: { type: Number, default: 0 },
});

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 8 },
  userType: { type: String, enum: ['creator', 'brand', 'admin'], required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  profileImage: { type: String },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  isSuspended: { type: Boolean, default: false },
  agreedToTerms: { type: Boolean, required: true, default: false },
  agreedToPrivacy: { type: Boolean, required: true, default: false },
  agreedAt: { type: Date },
  onboardingCompleted: { type: Boolean, default: false },
  creatorProfile: { type: creatorProfileSchema },
  brandProfile: { type: brandProfileSchema },
  stripeCustomerId: { type: String },
  stripeSubscriptionId: { type: String },
  subscriptionStatus: {
    type: String,
    enum: ['inactive', 'trialing', 'active', 'past_due', 'canceled'],
    default: 'inactive',
  },
  subscriptionPhase: { type: String, enum: ['intro', 'standard'], default: 'intro' },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  ratingCount: { type: Number, default: 0 },
  fcmTokens: [{ type: String }],
  lastActive: { type: Date, default: Date.now },
  passwordResetToken: { type: String },
  passwordResetExpires: { type: Date },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toPublicProfile = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  delete obj.fcmTokens;
  delete obj.stripeCustomerId;
  return obj;
};

userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('User', userSchema);
