import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useStripe } from '../../contexts/StripeContext';
import { CheckIcon, SparklesIcon, StarIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const Pricing = () => {
  const { isAuthenticated, user } = useAuth();
  const { createCheckoutSession } = useStripe();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async (priceId) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to upgrade');
      return;
    }

    setLoading(true);
    try {
      await createCheckoutSession(priceId);
    } catch (error) {
      toast.error('Failed to start checkout process');
      console.error('Checkout error:', error);
    } finally {
      setLoading(false);
    }
  };

  const freeFeatures = [
    '1 outfit recommendation per day',
    'Basic outfit descriptions',
    'Save favorite looks',
    'Browse public gallery',
    'Basic style preferences',
    'Community access'
  ];

  const premiumFeatures = [
    'Unlimited outfit recommendations',
    'Detailed recommendations with accessories & brands',
    'Photo analysis for body type detection',
    'Advanced AI styling tips',
    'Priority customer support',
    'Advanced filtering options',
    'Export recommendations',
    'Early access to new features',
    'Ad-free experience',
    'Premium outfit library access'
  ];

  const isPremium = user?.subscription?.type === 'premium';

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Choose Your Style Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Start free and upgrade when you're ready for unlimited AI-powered fashion recommendations
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Free Plan */}
          <div className="card border-2 border-gray-200 relative">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <SparklesIcon className="h-8 w-8 text-gray-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Free</h3>
              <div className="text-5xl font-bold text-gray-900 mb-2">$0</div>
              <p className="text-gray-600">Perfect to get started</p>
            </div>
            
            <ul className="space-y-4 mb-8">
              {freeFeatures.map((feature, index) => (
                <li key={index} className="flex items-start">
                  <CheckIcon className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>
            
            <button
              className="w-full btn-outline"
              disabled={isAuthenticated}
            >
              {isAuthenticated ? 'Current Plan' : 'Get Started Free'}
            </button>
          </div>

          {/* Premium Plan */}
          <div className="card border-2 border-primary-600 relative shadow-lg">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <span className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-6 py-2 rounded-full text-sm font-medium flex items-center">
                <StarIcon className="h-4 w-4 mr-1" />
                Most Popular
              </span>
            </div>
            
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-full mb-4">
                <StarIcon className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Premium</h3>
              <div className="text-5xl font-bold text-gray-900 mb-2">
                $9.99<span className="text-lg text-gray-600">/month</span>
              </div>
              <p className="text-gray-600">For fashion enthusiasts</p>
            </div>
            
            <ul className="space-y-4 mb-8">
              {premiumFeatures.map((feature, index) => (
                <li key={index} className="flex items-start">
                  <CheckIcon className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>
            
            <button
              onClick={() => handleUpgrade('price_premium_monthly')}
              disabled={loading || isPremium}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="loading-spinner mx-auto"></div>
              ) : isPremium ? (
                'Current Plan'
              ) : (
                'Upgrade to Premium'
              )}
            </button>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Frequently Asked Questions
          </h2>
          
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  How accurate are the AI recommendations?
                </h3>
                <p className="text-gray-600">
                  Our AI is trained on thousands of fashion combinations and considers your body type, 
                  skin tone, and style preferences to provide highly personalized recommendations.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Can I cancel my subscription anytime?
                </h3>
                <p className="text-gray-600">
                  Yes, you can cancel your premium subscription at any time. You'll continue to have 
                  access to premium features until the end of your billing period.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  What payment methods do you accept?
                </h3>
                <p className="text-gray-600">
                  We accept all major credit cards (Visa, MasterCard, American Express) and 
                  PayPal through our secure Stripe payment processing.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Is my photo data secure?
                </h3>
                <p className="text-gray-600">
                  Absolutely. We use industry-standard encryption and never share your personal 
                  photos. They're only used for AI analysis and stored securely.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Do you offer refunds?
                </h3>
                <p className="text-gray-600">
                  We offer a 7-day money-back guarantee for premium subscriptions. If you're not 
                  satisfied, contact us for a full refund.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Can I use the free plan forever?
                </h3>
                <p className="text-gray-600">
                  Yes! Our free plan includes 1 recommendation per day and basic features. 
                  You can use it as long as you'd like without any time limits.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="mt-16 text-center">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Still have questions?
          </h3>
          <p className="text-gray-600 mb-6">
            Our team is here to help you choose the right plan for your style needs.
          </p>
          <a
            href="mailto:support@aifashionboard.com"
            className="btn-outline inline-block"
          >
            Contact Support
          </a>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
