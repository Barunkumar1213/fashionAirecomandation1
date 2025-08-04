const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/payment/create-checkout-session
// @desc    Create Stripe checkout session for premium subscription
// @access  Private
router.post('/create-checkout-session', auth, async (req, res) => {
  try {
    const { priceId } = req.body;
    const user = await User.findById(req.user.id);

    // Create or retrieve Stripe customer
    let customerId = user.subscription.stripeCustomerId;
    
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: {
          userId: user._id.toString()
        }
      });
      customerId = customer.id;
      
      // Update user with customer ID
      user.subscription.stripeCustomerId = customerId;
      await user.save();
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId || 'price_premium_monthly', // Default price ID
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.CLIENT_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/pricing`,
      metadata: {
        userId: user._id.toString()
      }
    });

    res.json({ sessionId: session.id });
  } catch (error) {
    console.error('Stripe Error:', error);
    res.status(500).json({ message: 'Payment processing error' });
  }
});

// @route   POST /api/payment/webhook
// @desc    Handle Stripe webhooks
// @access  Public (but verified by Stripe)
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object);
        break;
      
      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event.data.object);
        break;
      
      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;
      
      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;
      
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;
      
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

// Handle successful checkout
async function handleCheckoutCompleted(session) {
  const userId = session.metadata.userId;
  const user = await User.findById(userId);
  
  if (user) {
    const subscription = await stripe.subscriptions.retrieve(session.subscription);
    
    user.subscription = {
      type: 'premium',
      stripeCustomerId: session.customer,
      stripeSubscriptionId: session.subscription,
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      status: 'active'
    };
    
    await user.save();
    console.log(`User ${userId} upgraded to premium`);
  }
}

// Handle successful payment
async function handlePaymentSucceeded(invoice) {
  const customerId = invoice.customer;
  const user = await User.findOne({ 'subscription.stripeCustomerId': customerId });
  
  if (user) {
    const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
    
    user.subscription.currentPeriodEnd = new Date(subscription.current_period_end * 1000);
    user.subscription.status = 'active';
    
    await user.save();
    console.log(`Payment succeeded for user ${user._id}`);
  }
}

// Handle failed payment
async function handlePaymentFailed(invoice) {
  const customerId = invoice.customer;
  const user = await User.findOne({ 'subscription.stripeCustomerId': customerId });
  
  if (user) {
    user.subscription.status = 'past_due';
    await user.save();
    console.log(`Payment failed for user ${user._id}`);
  }
}

// Handle subscription updates
async function handleSubscriptionUpdated(subscription) {
  const customerId = subscription.customer;
  const user = await User.findOne({ 'subscription.stripeCustomerId': customerId });
  
  if (user) {
    user.subscription.currentPeriodEnd = new Date(subscription.current_period_end * 1000);
    user.subscription.status = subscription.status === 'active' ? 'active' : 'canceled';
    
    await user.save();
    console.log(`Subscription updated for user ${user._id}`);
  }
}

// Handle subscription cancellation
async function handleSubscriptionDeleted(subscription) {
  const customerId = subscription.customer;
  const user = await User.findOne({ 'subscription.stripeCustomerId': customerId });
  
  if (user) {
    user.subscription.type = 'free';
    user.subscription.status = 'canceled';
    user.subscription.stripeSubscriptionId = null;
    
    await user.save();
    console.log(`Subscription canceled for user ${user._id}`);
  }
}

// @route   POST /api/payment/cancel-subscription
// @desc    Cancel user's subscription
// @access  Private
router.post('/cancel-subscription', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user.subscription.stripeSubscriptionId) {
      return res.status(400).json({ message: 'No active subscription found' });
    }

    // Cancel at period end
    await stripe.subscriptions.update(user.subscription.stripeSubscriptionId, {
      cancel_at_period_end: true
    });

    res.json({ message: 'Subscription will be canceled at the end of the current period' });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ message: 'Failed to cancel subscription' });
  }
});

// @route   GET /api/payment/subscription-status
// @desc    Get user's subscription status
// @access  Private
router.get('/subscription-status', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    let subscriptionDetails = null;
    
    if (user.subscription.stripeSubscriptionId) {
      try {
        subscriptionDetails = await stripe.subscriptions.retrieve(user.subscription.stripeSubscriptionId);
      } catch (error) {
        console.error('Error fetching subscription:', error);
      }
    }

    res.json({
      subscription: user.subscription,
      stripeDetails: subscriptionDetails,
      usage: user.usage
    });
  } catch (error) {
    console.error('Get subscription status error:', error);
    res.status(500).json({ message: 'Failed to get subscription status' });
  }
});

// @route   GET /api/payment/pricing
// @desc    Get pricing information
// @access  Public
router.get('/pricing', async (req, res) => {
  try {
    // In a real app, you'd fetch this from Stripe
    const pricing = {
      free: {
        name: 'Free',
        price: 0,
        features: [
          '1 outfit recommendation per day',
          'Basic outfit descriptions',
          'Save favorite looks',
          'Browse public gallery'
        ],
        limitations: [
          'Limited daily recommendations',
          'Basic descriptions only'
        ]
      },
      premium: {
        name: 'Premium',
        price: 9.99,
        priceId: 'price_premium_monthly',
        features: [
          'Unlimited outfit recommendations',
          'Detailed recommendations with accessories & brands',
          'Photo analysis for body type detection',
          'Priority customer support',
          'Advanced filtering options',
          'Export recommendations'
        ]
      }
    };

    res.json(pricing);
  } catch (error) {
    console.error('Get pricing error:', error);
    res.status(500).json({ message: 'Failed to get pricing information' });
  }
});

module.exports = router;
