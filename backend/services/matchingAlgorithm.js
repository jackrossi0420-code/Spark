const User = require('../models/User');
const Match = require('../models/Match');

const NICHE_WEIGHTS = {
  fashion: ['fashion', 'beauty', 'lifestyle'],
  beauty: ['beauty', 'fashion', 'lifestyle'],
  fitness: ['fitness', 'sports', 'lifestyle'],
  food: ['food', 'lifestyle', 'travel'],
  travel: ['travel', 'lifestyle', 'food'],
  tech: ['tech', 'gaming', 'education'],
  gaming: ['gaming', 'tech', 'entertainment'],
  lifestyle: ['lifestyle', 'fashion', 'beauty', 'food', 'travel'],
  parenting: ['parenting', 'lifestyle', 'education'],
  finance: ['finance', 'education', 'lifestyle'],
  education: ['education', 'finance', 'tech'],
  entertainment: ['entertainment', 'gaming', 'music'],
  sports: ['sports', 'fitness', 'lifestyle'],
  music: ['music', 'entertainment', 'lifestyle'],
  other: [],
};

const scoreNicheMatch = (creatorNiche, brandTargetNiches) => {
  if (!creatorNiche || !brandTargetNiches?.length) return 0;
  if (brandTargetNiches.includes(creatorNiche)) return 40;
  const relatedNiches = NICHE_WEIGHTS[creatorNiche] || [];
  const hasRelated = brandTargetNiches.some(n => relatedNiches.includes(n));
  return hasRelated ? 20 : 0;
};

const scoreAudienceSize = (followerCount) => {
  if (followerCount >= 1000000) return 30;
  if (followerCount >= 500000) return 25;
  if (followerCount >= 100000) return 20;
  if (followerCount >= 50000) return 15;
  if (followerCount >= 10000) return 10;
  if (followerCount >= 1000) return 5;
  return 0;
};

const scoreEngagement = (engagementRate) => {
  if (engagementRate >= 6) return 20;
  if (engagementRate >= 4) return 15;
  if (engagementRate >= 2) return 10;
  if (engagementRate >= 1) return 5;
  return 0;
};

const scoreRating = (rating, ratingCount) => {
  if (ratingCount < 3) return 5;
  if (rating >= 4.5) return 10;
  if (rating >= 4) return 7;
  if (rating >= 3) return 4;
  return 0;
};

const generateMatchesForBrand = async (brandId, limit = 20) => {
  const brand = await User.findById(brandId);
  if (!brand || brand.userType !== 'brand') return [];

  const blockedCategories = brand.brandProfile?.blockedCategories || [];

  const creators = await User.find({
    userType: 'creator',
    isActive: true,
    isSuspended: false,
    onboardingCompleted: true,
    subscriptionStatus: { $in: ['trialing', 'active'] },
    'creatorProfile.niche': { $nin: blockedCategories },
  });

  const existingMatches = await Match.find({ brand: brandId }).select('creator');
  const matchedCreatorIds = new Set(existingMatches.map(m => m.creator.toString()));

  const scored = creators
    .filter(c => !matchedCreatorIds.has(c._id.toString()))
    .map(creator => {
      const nicheMatch = scoreNicheMatch(creator.creatorProfile?.niche, brand.brandProfile?.targetNiches);
      const audienceSize = scoreAudienceSize(creator.creatorProfile?.followerCount || 0);
      const engagementRate = scoreEngagement(creator.creatorProfile?.engagementRate || 0);
      const ratingBonus = scoreRating(creator.rating, creator.ratingCount);
      const score = nicheMatch + audienceSize + engagementRate + ratingBonus;

      return {
        creator: creator._id,
        brand: brandId,
        score,
        scoreBreakdown: { nicheMatch, audienceSize, engagementRate, ratingBonus },
      };
    })
    .filter(m => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  const matches = await Promise.all(
    scored.map(m => Match.findOneAndUpdate(
      { creator: m.creator, brand: m.brand },
      { $setOnInsert: m },
      { upsert: true, new: true }
    ))
  );

  return matches;
};

const generateMatchesForCreator = async (creatorId, limit = 20) => {
  const creator = await User.findById(creatorId);
  if (!creator || creator.userType !== 'creator') return [];

  const brands = await User.find({
    userType: 'brand',
    isActive: true,
    isSuspended: false,
    onboardingCompleted: true,
    'brandProfile.website': { $exists: true, $ne: '' },
  });

  const existingMatches = await Match.find({ creator: creatorId }).select('brand');
  const matchedBrandIds = new Set(existingMatches.map(m => m.brand.toString()));

  const scored = brands
    .filter(b => !matchedBrandIds.has(b._id.toString()))
    .filter(b => !(b.brandProfile?.blockedCategories || []).includes(creator.creatorProfile?.niche))
    .map(brand => {
      const nicheMatch = scoreNicheMatch(creator.creatorProfile?.niche, brand.brandProfile?.targetNiches);
      const audienceSize = scoreAudienceSize(creator.creatorProfile?.followerCount || 0);
      const engagementRate = scoreEngagement(creator.creatorProfile?.engagementRate || 0);
      const ratingBonus = scoreRating(brand.rating, brand.ratingCount);
      const score = nicheMatch + audienceSize + engagementRate + ratingBonus;

      return {
        creator: creatorId,
        brand: brand._id,
        score,
        scoreBreakdown: { nicheMatch, audienceSize, engagementRate, ratingBonus },
      };
    })
    .filter(m => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  const matches = await Promise.all(
    scored.map(m => Match.findOneAndUpdate(
      { creator: m.creator, brand: m.brand },
      { $setOnInsert: m },
      { upsert: true, new: true }
    ))
  );

  return matches;
};

module.exports = { generateMatchesForBrand, generateMatchesForCreator };
