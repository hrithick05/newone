import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Crown, Check, Calendar, CreditCard, Settings, ChevronRight, Star, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';

interface SubscriptionPlan {
  id: string;
  name: string;
  price: string;
  billLimit: string;
  features: string[];
  isPopular?: boolean;
}

const Subscription = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('http://localhost:8000/api/users/subscription', {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          setSubscription(data);
        } else {
          console.error('Failed to fetch subscription data');
          setSubscription({
            subscription: { plan: 'free', status: 'inactive' },
            isActive: false,
            isPremium: false,
            isExpired: false
          });
        }
      } catch (error) {
        console.error('Error fetching subscription:', error);
        setSubscription({
          subscription: { plan: 'free', status: 'inactive' },
          isActive: false,
          isPremium: false,
          isExpired: false
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchSubscription();
    }
  }, [user]);

  const plans: SubscriptionPlan[] = [
    {
      id: 'basic',
      name: 'Basic',
      price: '₹1,500',
      billLimit: '10k limit',
      features: [
        '10,000 shopping bills per month',
        'Basic receipt scanning',
        'Expense categorization',
        'Monthly reports',
        'Email support'
      ],
    },
    {
      id: 'standard',
      name: 'Standard',
      price: '₹4,999',
      billLimit: '50k limit',
      features: [
        '50,000 shopping bills per month',
        'Advanced OCR scanning',
        'Smart categorization',
        'Weekly & monthly reports',
        'Budget tracking',
        'Priority support',
        'Export to Excel/PDF'
      ],
      isPopular: true,
    },
    {
      id: 'premium',
      name: 'Premium',
      price: '₹10,000',
      billLimit: '1 lakh limit',
      features: [
        '100,000 shopping bills per month',
        'AI-powered insights',
        'Automatic merchant detection',
        'Real-time analytics',
        'Custom integrations',
        '24/7 support',
        'API access',
        'White-label option'
      ],
    },
  ];

  const handleUpgrade = async (planId: string) => {
    try {
      const response = await fetch('http://localhost:8000/api/users/upgrade-subscription', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ plan: planId }),
      });

      if (response.ok) {
        const data = await response.json();
        setSubscription(data);
        toast({
          title: "Subscription Upgraded!",
          description: `Welcome to ${planId} plan. Enjoy premium features!`,
        });
      } else {
        const errorData = await response.json();
        toast({
          title: "Upgrade Failed",
          description: errorData.message || "Failed to upgrade subscription",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Upgrade error:', error);
      toast({
        title: "Upgrade Failed",
        description: "Network error. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCancelSubscription = () => {
    // For now, just show a message since we don't have a cancel endpoint
    toast({
      title: "Contact Support",
      description: "Please contact support to cancel your subscription.",
    });
  };

  const stats = {
    totalBills: 24,
    totalMoney: "₹1,24,850",
    totalPoints: 1248,
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <Navbar stats={stats} />
      
      <main className="container mx-auto px-4 pt-24 pb-8">
        <div className="space-y-8">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-white">Subscription Plans</h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Choose the perfect plan for your shopping bill management needs
            </p>
          </div>

          {subscription?.isActive && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-700">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    {subscription?.isPremium ? (
                      <Crown className="h-8 w-8 text-yellow-500" />
                    ) : (
                      <Star className="h-8 w-8 text-blue-500" />
                    )}
                    <div>
                      <h2 className="text-2xl font-bold text-white">Current Plan</h2>
                      <p className="text-gray-400">Active subscription</p>
                    </div>
                  </div>
                  <div className={`px-4 py-2 rounded-full text-sm font-medium ${
                    subscription?.isActive 
                      ? 'bg-green-900 text-green-400' 
                      : 'bg-red-900 text-red-400'
                  }`}>
                    {subscription?.isActive ? 'Active' : 'Inactive'}
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-3xl font-bold text-purple-400 capitalize">
                        {subscription?.subscription?.plan || 'Free'}
                      </h3>
                      <p className="text-gray-400">
                        {subscription?.subscription?.plan === 'premium' ? '1 lakh limit' : 
                         subscription?.subscription?.plan === 'standard' ? '50k limit' :
                         subscription?.subscription?.plan === 'basic' ? '10k limit' : 'Basic Features'}
                      </p>
                      <p className="text-4xl font-bold text-white mt-2">
                        {subscription?.subscription?.plan === 'premium' ? '₹10,000' :
                         subscription?.subscription?.plan === 'standard' ? '₹4,999' :
                         subscription?.subscription?.plan === 'basic' ? '₹1,500' : 'Free'}<span className="text-lg text-gray-400">/month</span>
                      </p>
                    </div>
                    
                    {subscription?.subscription?.endDate && (
                      <div className="flex items-center space-x-2 text-gray-400">
                        <Calendar className="h-4 w-4" />
                        <span>Expires: {new Date(subscription.subscription.endDate).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-semibold text-white">Plan Features</h4>
                    <div className="space-y-2">
                      {subscription?.subscription?.plan === 'premium' ? (
                        <>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">100,000 shopping bills per month</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">AI-powered insights</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">Real-time analytics</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">24/7 support</span>
                          </div>
                        </>
                      ) : subscription?.subscription?.plan === 'standard' ? (
                        <>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">50,000 shopping bills per month</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">Advanced OCR scanning</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">Budget tracking</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">Priority support</span>
                          </div>
                        </>
                      ) : subscription?.subscription?.plan === 'basic' ? (
                        <>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">10,000 shopping bills per month</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">Basic receipt scanning</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">Expense categorization</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">Email support</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">Basic Bill Management</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">Up to 10 Bills</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">Basic Categories</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-gray-400">Email Support</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 mt-8 pt-6 border-t border-gray-700">
                  <Button variant="outline" className="flex items-center space-x-2 border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white">
                    <Settings className="h-4 w-4" />
                    <span>Manage Plan</span>
                  </Button>
                  <Button variant="outline" className="flex items-center space-x-2 border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white">
                    <CreditCard className="h-4 w-4" />
                    <span>Billing History</span>
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={handleCancelSubscription}
                    className="text-red-400 hover:text-red-300"
                  >
                    Cancel Subscription
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-6">
            {!subscription?.isActive && (
              <div className="text-center">
                <h2 className="text-2xl font-bold text-white mb-2">Choose Your Plan</h2>
                <p className="text-gray-400">Upgrade to unlock powerful shopping bill management features</p>
              </div>
            )}

            {isLoading ? (
              <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-700 animate-pulse">
                    <div className="space-y-6">
                      <div>
                        <div className="h-6 bg-gray-700 rounded w-1/2 mb-2"></div>
                        <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                      </div>
                      <div className="h-8 bg-gray-700 rounded w-1/3"></div>
                      <div className="space-y-3">
                        {[1, 2, 3, 4].map((j) => (
                          <div key={j} className="h-4 bg-gray-700 rounded"></div>
                        ))}
                      </div>
                      <div className="h-10 bg-gray-700 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {plans.map((plan) => {
                  const isCurrentPlan = subscription?.subscription?.plan === plan.id;
                  const isActive = subscription?.isActive;
                  
                  return (
                    <div
                      key={plan.id}
                      className={`bg-gray-800 rounded-lg p-6 shadow-sm border relative ${
                        plan.isPopular 
                          ? 'border-purple-500 scale-105' 
                          : 'border-gray-700'
                      } ${
                        isCurrentPlan && isActive
                          ? 'border-green-500'
                          : ''
                      }`}
                    >
                      {plan.isPopular && (
                        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                          <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                            Most Popular
                          </div>
                        </div>
                      )}

                      {isCurrentPlan && isActive && (
                        <div className="absolute -top-3 right-4">
                          <div className="bg-green-600 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1">
                            <Check className="h-3 w-3" />
                            <span>Current</span>
                          </div>
                        </div>
                      )}

                      <div className="space-y-6">
                        <div>
                          <h3 className="text-2xl font-bold text-white">{plan.name}</h3>
                          <p className="text-gray-400">{plan.billLimit}</p>
                        </div>

                        <div>
                          <span className="text-4xl font-bold text-white">{plan.price}</span>
                          <span className="text-gray-400">/month</span>
                        </div>

                        <div className="space-y-3">
                          {plan.features.map((feature, index) => (
                            <div key={index} className="flex items-start space-x-3">
                              <Check className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-400 text-sm">{feature}</span>
                            </div>
                          ))}
                        </div>

                        <Button
                          onClick={() => handleUpgrade(plan.id)}
                          disabled={isCurrentPlan && isActive}
                          className={
                            isCurrentPlan && isActive
                              ? "w-full opacity-50 cursor-not-allowed bg-gray-600 text-gray-400"
                              : plan.isPopular 
                              ? "w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white" 
                              : "w-full bg-gray-700 hover:bg-gray-600 text-white border border-gray-600"
                          }
                        >
                          {isCurrentPlan && isActive 
                            ? 'Current Plan' 
                            : isActive 
                            ? 'Switch Plan' 
                            : 'Subscribe Now'
                          }
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {!subscription?.isActive && (
            <div className="text-center space-y-4 max-w-2xl mx-auto">
              <div className="bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-700">
                <h3 className="text-lg font-semibold text-white mb-2">Need Help Choosing?</h3>
                <p className="text-gray-400 mb-4">
                  Contact our team to find the perfect plan for your shopping bill management needs.
                </p>
                <Button variant="outline" className="border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white">
                  Contact Sales
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Subscription;