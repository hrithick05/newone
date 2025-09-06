import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Receipt, 
  CreditCard, 
  TrendingUp, 
  Users, 
  DollarSign, 
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Crown,
  Star,
  Check,
  Flame,
  Gift,
  ShoppingBag,
  Camera,
  Bell,
  Filter,
  Download,
  Wallet,
  Tag,
  Lock,
  Trophy,
  List,
  ShoppingCart,
  FileText,
  Settings,
  Shield,
  Globe,
  CreditCard as PaymentIcon,
  Eye
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [subscription, setSubscription] = useState(null);

  // Add CSS animations for pie chart
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeInScale {
        0% {
          opacity: 0;
          transform: scale(0.8);
        }
        100% {
          opacity: 1;
          transform: scale(1);
        }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);
  const [isLoadingSubscription, setIsLoadingSubscription] = useState(true);
  const [selectedTimePeriod, setSelectedTimePeriod] = useState('month');

  // Fetch subscription data
  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        console.log('Dashboard: Fetching subscription for user:', user);
        setIsLoadingSubscription(true);
        
        const response = await fetch('http://localhost:8000/api/users/subscription', {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        console.log('Dashboard: Subscription API response status:', response.status);

        if (response.ok) {
          const data = await response.json();
          console.log('Dashboard: Subscription data received:', data);
          // FOR TESTING: Force premium status
          data.isPremium = true;
          data.isActive = true;
          data.subscription.plan = 'premium';
          data.subscription.status = 'active';
          setSubscription(data);
        } else {
          const errorData = await response.json();
          console.error('Dashboard: Failed to fetch subscription data:', errorData);
          
          // Fallback: Try to use subscription data from user object
          if (user && user.subscription) {
            console.log('Dashboard: Using subscription data from user object:', user.subscription);
            setSubscription({
              subscription: user.subscription,
              isActive: true, // FOR TESTING: Force active
              isPremium: true, // FOR TESTING: Force premium
              isExpired: false
            });
          } else {
            // FOR TESTING: Force premium status even for free users
            setSubscription({
              subscription: { plan: 'premium', status: 'active' },
              isActive: true,
              isPremium: true,
              isExpired: false
            });
          }
        }
      } catch (error) {
        console.error('Dashboard: Error fetching subscription:', error);
        
        // Fallback: Try to use subscription data from user object
        if (user && user.subscription) {
          console.log('Dashboard: Using subscription data from user object (catch):', user.subscription);
          setSubscription({
            subscription: user.subscription,
            isActive: true, // FOR TESTING: Force active
            isPremium: true, // FOR TESTING: Force premium
            isExpired: false
          });
        } else {
          // FOR TESTING: Force premium status even for free users
          setSubscription({
            subscription: { plan: 'premium', status: 'active' },
            isActive: true,
            isPremium: true,
            isExpired: false
          });
        }
      } finally {
        setIsLoadingSubscription(false);
      }
    };

    if (user) {
      console.log('Dashboard: User found, fetching subscription:', user);
      fetchSubscription();
    } else {
      console.log('Dashboard: No user found');
    }
  }, [user]);

  const stats = {
    totalBills: 24,
    totalMoney: "₹1,24,850",
    totalPoints: 1200,
    monthlySpent: "₹8,300",
    monthlySaved: "₹650",
    monthlyReceipts: 12,
    currentStreak: 3,
    pendingReviews: 2
  };

  // Mock data for enhanced features
  const spendingData = {
    week: [
      { date: 'Mon', amount: 1200, category: 'groceries' },
      { date: 'Tue', amount: 1800, category: 'dining' },
      { date: 'Wed', amount: 1500, category: 'transport' },
      { date: 'Thu', amount: 2200, category: 'utilities' },
      { date: 'Fri', amount: 1900, category: 'groceries' },
      { date: 'Sat', amount: 2800, category: 'dining' },
      { date: 'Sun', amount: 1600, category: 'transport' }
    ],
    month: [
      { date: 'Aug 28', amount: 8200, category: 'groceries' },
      { date: 'Sep 4', amount: 11200, category: 'dining' },
      { date: 'Sep 11', amount: 9800, category: 'transport' },
      { date: 'Sep 18', amount: 13300, category: 'utilities' },
      { date: 'Sep 25', amount: 15600, category: 'groceries' },
      { date: 'Oct 2', amount: 12400, category: 'dining' },
      { date: 'Oct 9', amount: 18900, category: 'transport' }
    ],
    quarter: [
      { date: 'Jul', amount: 45000, category: 'groceries' },
      { date: 'Aug', amount: 52000, category: 'dining' },
      { date: 'Sep', amount: 48000, category: 'transport' },
      { date: 'Oct', amount: 61000, category: 'utilities' }
    ],
    year: [
      { date: 'Q1', amount: 180000, category: 'groceries' },
      { date: 'Q2', amount: 220000, category: 'dining' },
      { date: 'Q3', amount: 195000, category: 'transport' },
      { date: 'Q4', amount: 250000, category: 'utilities' }
    ]
  };

  const timePeriods = [
    { id: 'week', label: 'Week' },
    { id: 'month', label: 'Month' },
    { id: 'quarter', label: '3 Months' },
    { id: 'year', label: 'Year' }
  ];

  const suggestedCoupons = [
    {
      id: 1,
      merchant: 'Amazon',
      offer: '₹200 off',
      description: 'Min ₹1000',
      points: 500,
      daysLeft: 2,
      onlyLeft: 2,
      icon: ShoppingBag,
      color: 'bg-orange-500'
    },
    {
      id: 2,
      merchant: 'Zomato',
      offer: '₹150 off',
      description: 'Min ₹300',
      points: 500,
      daysLeft: 2,
      icon: Gift,
      color: 'bg-green-500'
    }
  ];

  const userProfile = {
    name: 'Santhosh',
    points: 1200,
    pointsValue: '₹12.00',
    memberSince: 'Apr 2025',
    isVerified: false,
    badges: [
      { name: 'Trusted Seller', icon: Check, color: 'bg-green-500' },
      { name: '127+ Successful trades', icon: Trophy, color: 'bg-yellow-500' }
    ],
    activity: [
      { name: 'My Listings', count: 8, icon: List, color: 'text-green-500' },
      { name: 'My Claims', count: 2, icon: ShoppingCart, color: 'text-green-500' },
      { name: 'Transactions', count: 45, icon: FileText, color: 'text-green-500' },
      { name: 'Saved Reports', count: 3, icon: FileText, color: 'text-green-500' }
    ]
  };

  const dashboardStats = [
    {
      title: "Total Bills",
      value: "24",
      change: "+12%",
      changeType: "positive" as const,
      icon: Receipt,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10"
    },
    {
      title: "Total Amount",
      value: "₹1,24,850",
      change: "+8%",
      changeType: "positive" as const,
      icon: DollarSign,
      color: "text-green-500",
      bgColor: "bg-green-500/10"
    },
    {
      title: "Points Earned",
      value: "1,248",
      change: "+15%",
      changeType: "positive" as const,
      icon: TrendingUp,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10"
    },
    {
      title: "This Month",
      value: "₹45,230",
      change: "-3%",
      changeType: "negative" as const,
      icon: Calendar,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10"
    }
  ];

  const recentBills = [
    { id: 1, merchant: "Big Bazaar", amount: "₹2,450", date: "2024-01-15", category: "Groceries" },
    { id: 2, merchant: "Croma Electronics", amount: "₹15,999", date: "2024-01-12", category: "Electronics" },
    { id: 3, merchant: "Zara", amount: "₹3,299", date: "2024-01-10", category: "Clothing" },
    { id: 4, merchant: "McDonald's", amount: "₹599", date: "2024-01-08", category: "Food" },
    { id: 5, merchant: "Amazon", amount: "₹1,250", date: "2024-01-05", category: "Online" }
  ];

  const quickActions = [
    {
      title: "Add New Bill",
      description: "Upload or manually add a new bill",
      icon: Receipt,
      action: () => navigate('/bills'),
      color: "bg-blue-500/10 text-blue-500"
    },
    {
      title: "View Bills",
      description: "Browse all your bills",
      icon: CreditCard,
      action: () => navigate('/bills'),
      color: "bg-green-500/10 text-green-500"
    },
    {
      title: "Manage Subscription",
      description: "Upgrade or manage your plan",
      icon: Users,
      action: () => navigate('/subscription'),
      color: "bg-purple-500/10 text-purple-500"
    },
    {
      title: "Profile Settings",
      description: "Update your account information",
      icon: Users,
      action: () => navigate('/profile'),
      color: "bg-orange-500/10 text-orange-500"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-900">
      <Navbar stats={stats} />
      
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-gray-800 shadow-lg min-h-screen pt-20">
          <div className="p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Receipt className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-white">{user?.name || 'User'}</h2>
                <p className="text-sm text-gray-400">Welcome back!</p>
              </div>
            </div>

            {/* Points Summary */}
            <div className="bg-gradient-to-r from-purple-500 to-orange-500 rounded-lg p-4 text-white mb-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold">{userProfile.points} pts</h3>
                <p className="text-white/80 text-sm">≈ {userProfile.pointsValue}</p>
                <Button className="bg-white text-purple-600 hover:bg-white/90 text-sm mt-2 w-full">
                  Redeem Points
                </Button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                <span className="text-sm text-gray-300">Total Bills</span>
                <span className="font-semibold text-purple-400">{stats.totalBills}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                <span className="text-sm text-gray-300">This Month</span>
                <span className="font-semibold text-green-400">{stats.monthlySpent}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                <span className="text-sm text-gray-300">Saved</span>
                <span className="font-semibold text-green-400">{stats.monthlySaved}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 p-8 pt-24">
        <div className="max-w-7xl mx-auto">
            {/* Header */}
          <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
              <p className="text-gray-400">Overview of your bill management and savings</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-400">Total Spent</p>
                    <p className="text-2xl font-bold text-white">{stats.monthlySpent}</p>
                  </div>
                  <div className="p-3 bg-green-900 rounded-lg">
                    <DollarSign className="h-6 w-6 text-green-400" />
                  </div>
                </div>
              </div>

              <div className="bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-400">Saved</p>
                    <p className="text-2xl font-bold text-green-400">{stats.monthlySaved}</p>
                  </div>
                  <div className="p-3 bg-green-900 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-green-400" />
                  </div>
                </div>
              </div>

              <div className="bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-400">Receipts</p>
                    <p className="text-2xl font-bold text-white">{stats.monthlyReceipts}</p>
                  </div>
                  <div className="p-3 bg-purple-900 rounded-lg">
                    <Receipt className="h-6 w-6 text-purple-400" />
                  </div>
                </div>
              </div>

              <div className="bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-400">Streak</p>
                    <p className="text-2xl font-bold text-orange-400">{stats.currentStreak} days</p>
                  </div>
                  <div className="p-3 bg-orange-900 rounded-lg">
                    <Flame className="h-6 w-6 text-orange-400" />
                  </div>
                </div>
              </div>
                  </div>

            {/* Spending Chart */}
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 shadow-xl border border-gray-600 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Spending Trend
                </h2>
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-purple-400" />
                  <Download className="h-4 w-4 text-purple-400" />
                  </div>
                </div>

              {/* Time Period Filters */}
              <div className="flex space-x-1 mb-6 bg-gradient-to-r from-gray-700 to-gray-600 rounded-xl p-1">
                {timePeriods.map((period) => (
                  <button
                    key={period.id}
                    onClick={() => setSelectedTimePeriod(period.id)}
                    className={`flex-1 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                      selectedTimePeriod === period.id
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg transform scale-105'
                        : 'text-gray-300 hover:text-white hover:bg-gray-500 hover:scale-105'
                    }`}
                  >
                    {period.label}
                  </button>
                ))}
              </div>
              
              {/* Charts Grid */}
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Bar Chart */}
                <div className="relative h-64 bg-gradient-to-br from-gray-700 to-gray-800 rounded-xl p-4 border border-gray-600 shadow-lg">
                  {/* Background Grid Lines */}
                  <div className="absolute inset-4 flex flex-col justify-between">
                    {[0, 25, 50, 75, 100].map((line, index) => (
                      <div key={index} className="border-t border-purple-300 opacity-30"></div>
            ))}
          </div>

                  {/* Chart Bars */}
                  <div className="relative flex items-end justify-between h-full px-2">
                    {spendingData[selectedTimePeriod].map((item, index) => {
                      const maxAmount = Math.max(...spendingData[selectedTimePeriod].map(d => d.amount));
                      const barHeight = Math.max((item.amount / maxAmount) * 180, 25);
                      const colors = [
                        'from-purple-500 to-purple-400',
                        'from-pink-500 to-pink-400', 
                        'from-blue-500 to-blue-400',
                        'from-green-500 to-green-400',
                        'from-orange-500 to-orange-400',
                        'from-red-500 to-red-400',
                        'from-indigo-500 to-indigo-400'
                      ];
                      return (
                        <div key={index} className="flex flex-col items-center justify-end h-full group">
                          <div className="text-sm font-bold text-white mb-2 bg-gray-800 px-2 py-1 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300">
                            ₹{(item.amount / 1000).toFixed(1)}k
                          </div>
                          <div 
                            className={`bg-gradient-to-t ${colors[index % colors.length]} rounded-t-xl w-14 shadow-xl hover:shadow-2xl transition-all duration-300 group-hover:scale-110`}
                            style={{ height: `${barHeight}px` }}
                          ></div>
                          <div className="text-xs text-gray-300 mt-2 font-medium">{item.date}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Corporate Style Pie Chart */}
                <div className="relative h-80 bg-gray-900 p-8 border border-gray-700">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-bold text-white tracking-wide">
                      QUARTERLY SPENDING
                    </h3>
                    <div className="text-sm text-gray-400 bg-gray-800 px-4 py-2 rounded">
                      {selectedTimePeriod.charAt(0).toUpperCase() + selectedTimePeriod.slice(1)}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-center h-56">
                    <div className="relative w-72 h-72">
                      {/* Corporate Pie Chart SVG */}
                      <svg className="w-full h-full" viewBox="0 0 200 200">
                        {(() => {
                          const total = spendingData[selectedTimePeriod].reduce((sum, item) => sum + item.amount, 0);
                          let cumulativePercentage = 0;
                          
                          // Corporate color palette - darker, more professional
                          const colors = [
                            '#6B46C1', // Dark Purple
                            '#A855F7', // Light Purple  
                            '#F97316', // Orange
                            '#EF4444', // Red
                            '#3B82F6', // Blue
                            '#10B981', // Green
                            '#F59E0B'  // Amber
                          ];
                          
                          return spendingData[selectedTimePeriod].map((item, index) => {
                            const percentage = (item.amount / total) * 100;
                            const startAngle = (cumulativePercentage / 100) * 360;
                            const endAngle = ((cumulativePercentage + percentage) / 100) * 360;
                            cumulativePercentage += percentage;
                            
                            const radius = 85;
                            const centerX = 100;
                            const centerY = 100;
                            
                            const startAngleRad = (startAngle * Math.PI) / 180;
                            const endAngleRad = (endAngle * Math.PI) / 180;
                            
                            const x1 = centerX + radius * Math.cos(startAngleRad);
                            const y1 = centerY + radius * Math.sin(startAngleRad);
                            const x2 = centerX + radius * Math.cos(endAngleRad);
                            const y2 = centerY + radius * Math.sin(endAngleRad);
                            
                            const largeArcFlag = percentage > 50 ? 1 : 0;
                            
                            const pathData = [
                              `M ${centerX} ${centerY}`,
                              `L ${x1} ${y1}`,
                              `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                              'Z'
                            ].join(' ');
                            
                            return (
                              <g key={index}>
                                <path
                                  d={pathData}
                                  fill={colors[index % colors.length]}
                                  stroke="#1F2937"
                                  strokeWidth="2"
                                  className="hover:opacity-80 transition-opacity duration-200"
                                />
                              </g>
                            );
                          });
                        })()}
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Corporate Style Legend with Horizontal Bars */}
              <div className="space-y-6 mt-8">
                {(() => {
                  const total = spendingData[selectedTimePeriod].reduce((sum, item) => sum + item.amount, 0);
                  const colors = [
                    '#6B46C1', // Dark Purple
                    '#A855F7', // Light Purple  
                    '#F97316', // Orange
                    '#EF4444', // Red
                    '#3B82F6', // Blue
                    '#10B981', // Green
                    '#F59E0B'  // Amber
                  ];
                  const categories = ['GROCERIES', 'DINING', 'TRANSPORT', 'UTILITIES', 'ENTERTAINMENT', 'HEALTHCARE', 'OTHER'];
                  
                  // Group items into pairs for two-column layout
                  const pairs = [];
                  for (let i = 0; i < spendingData[selectedTimePeriod].length; i += 2) {
                    pairs.push([
                      spendingData[selectedTimePeriod][i],
                      spendingData[selectedTimePeriod][i + 1]
                    ]);
                  }
                  
                  return pairs.map((pair, pairIndex) => (
                    <div key={pairIndex} className="space-y-4">
                      {/* Horizontal color bars */}
                      <div className="flex space-x-4">
                        {pair.map((item, itemIndex) => {
                          if (!item) return null;
                          const globalIndex = pairIndex * 2 + itemIndex;
                          return (
                            <div key={globalIndex} className="flex-1">
                              <div 
                                className="h-3 rounded-sm"
                                style={{ backgroundColor: colors[globalIndex % colors.length] }}
                              ></div>
                            </div>
                          );
                        })}
                      </div>
                      
                      {/* Text labels in two columns */}
                      <div className="grid grid-cols-2 gap-8">
                        {pair.map((item, itemIndex) => {
                          if (!item) return null;
                          const globalIndex = pairIndex * 2 + itemIndex;
                          const percentage = total > 0 ? ((item.amount / total) * 100).toFixed(1) : '0.0';
                          const amount = (item.amount / 1000).toFixed(1);
                          
                          return (
                            <div key={globalIndex} className="space-y-1">
                              <div className="text-lg font-bold text-white">
                                {categories[globalIndex] || 'OTHER'}
                              </div>
                              <div className="text-sm text-gray-400">
                                ₹{amount}k • {percentage}%
                              </div>
                              <div className="text-xs text-gray-500">
                                {item.date}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>

            {/* Recent Bills and Coupons */}
            <div className="grid lg:grid-cols-2 gap-8">
            {/* Recent Bills */}
              <div className="bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-700">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-white">Recent Bills</h2>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigate('/bills')}
                    className="border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white"
                  >
                    View All
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {recentBills.map((bill) => (
                    <div key={bill.id} className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-purple-900 rounded-lg flex items-center justify-center">
                          <Receipt className="h-5 w-5 text-purple-400" />
                        </div>
                        <div>
                          <h3 className="font-medium text-white">{bill.merchant}</h3>
                          <p className="text-sm text-gray-400">{bill.category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-green-400">{bill.amount}</p>
                        <p className="text-sm text-gray-400">{bill.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggested Coupons */}
              <div className="bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-700">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-white">Suggested Coupons</h2>
                  <Button variant="link" className="text-green-400 p-0">
                    See all
                  </Button>
            </div>
                
                <div className="space-y-4">
                  {suggestedCoupons.map((coupon) => (
                    <div key={coupon.id} className="border border-gray-600 rounded-lg p-4 hover:shadow-md transition-shadow bg-gray-700">
                      <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 ${coupon.color} rounded-lg flex items-center justify-center`}>
                            <coupon.icon className="h-4 w-4 text-white" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-white">{coupon.merchant}</h3>
                            <p className="text-sm text-gray-400">{coupon.description}</p>
                        </div>
                      </div>
                        {coupon.onlyLeft && (
                          <div className="bg-red-900 text-red-400 px-2 py-1 rounded-full text-xs font-medium">
                            Only {coupon.onlyLeft} left
              </div>
                  )}
                </div>
                
                      <div className="mb-3">
                        <h4 className="text-lg font-bold text-white">{coupon.offer}</h4>
                        <p className="text-sm text-gray-400">{coupon.daysLeft} days left • {coupon.points} pts</p>
                    </div>
                    
                    <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-400">
                          by FoodLover99 <span className="text-yellow-500">★</span> 4.8 (127)
                    </div>
                        <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white">
                          View
                        </Button>
                        </div>
                      </div>
                  ))}
              </div>
            </div>
          </div>

        </div>
      </main>
      </div>
    </div>
  );
};

export default Dashboard;


