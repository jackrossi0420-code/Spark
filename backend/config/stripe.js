const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const PLANS = {
  CREATOR_INTRO: {
    priceId: process.env.STRIPE_CREATOR_PRICE_ID_INTRO,
    amount: 100,
    currency: 'usd',
    interval: 'month',
    trialMonths: 3,
    description: '$1/month for first 3 months',
  },
  CREATOR_STANDARD: {
    priceId: process.env.STRIPE_CREATOR_PRICE_ID_STANDARD,
    amount: 3500,
    currency: 'usd',
    interval: 'month',
    description: '$35/month standard plan',
  },
};

module.exports = { stripe, PLANS };
