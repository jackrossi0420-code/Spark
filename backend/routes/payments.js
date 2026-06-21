const express = require('express');
const { stripe, PLANS } = require('../config/stripe');
const User = require('../models/User');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/create-subscription', protect, requireRole('creator'), async (req, res) => {
  const user = await User.findById(req.user._id);

  let customerId = user.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      name: `${user.firstName} ${user.lastName}`,
      metadata: { userId: user._id.toString() },
    });
    customerId = customer.id;
    user.stripeCustomerId = customerId;
    await user.save();
  }

  const { paymentMethodId } = req.body;
  if (paymentMethodId) {
    await stripe.paymentMethods.attach(paymentMethodId, { customer: customerId });
    await stripe.customers.update(customerId, {
      invoice_settings: { default_payment_method: paymentMethodId },
    });
  }

  const subscription = await stripe.subscriptions.create({
    customer: customerId,
    items: [{ price: PLANS.CREATOR_INTRO.priceId }],
    expand: ['latest_invoice.payment_intent'],
    metadata: { userId: user._id.toString() },
  });

  user.stripeSubscriptionId = subscription.id;
  user.subscriptionStatus = subscription.status;
  user.subscriptionPhase = 'intro';
  await user.save();

  res.json({
    subscriptionId: subscription.id,
    clientSecret: subscription.latest_invoice?.payment_intent?.client_secret,
    status: subscription.status,
  });
});

router.post('/cancel-subscription', protect, requireRole('creator'), async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user.stripeSubscriptionId) return res.status(400).json({ message: 'No active subscription' });

  const subscription = await stripe.subscriptions.update(user.stripeSubscriptionId, {
    cancel_at_period_end: true,
  });

  res.json({ message: 'Subscription will cancel at period end', subscription });
});

router.get('/subscription-status', protect, async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user.stripeSubscriptionId) {
    return res.json({ status: 'inactive', plan: null });
  }

  const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
  res.json({
    status: subscription.status,
    currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    phase: user.subscriptionPhase,
  });
});

router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).json({ message: `Webhook error: ${err.message}` });
  }

  switch (event.type) {
    case 'customer.subscription.updated': {
      const sub = event.data.object;
      const user = await User.findOne({ stripeSubscriptionId: sub.id });
      if (user) {
        user.subscriptionStatus = sub.status;
        const invoiceCount = await stripe.invoices.list({ subscription: sub.id, limit: 100 });
        if (invoiceCount.data.length > 3) user.subscriptionPhase = 'standard';
        await user.save();
      }
      break;
    }
    case 'customer.subscription.deleted': {
      const sub = event.data.object;
      await User.findOneAndUpdate(
        { stripeSubscriptionId: sub.id },
        { subscriptionStatus: 'canceled' }
      );
      break;
    }
    case 'invoice.payment_failed': {
      const invoice = event.data.object;
      await User.findOneAndUpdate(
        { stripeCustomerId: invoice.customer },
        { subscriptionStatus: 'past_due' }
      );
      break;
    }
  }

  res.json({ received: true });
});

router.post('/admin/refund', protect, requireRole('admin'), async (req, res) => {
  const { paymentIntentId, amount, reason } = req.body;
  const refund = await stripe.refunds.create({
    payment_intent: paymentIntentId,
    amount,
    reason: reason || 'requested_by_customer',
  });
  res.json({ refund });
});

module.exports = router;
