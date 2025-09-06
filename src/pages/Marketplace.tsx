import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Menu, 
  ShoppingBag, 
  Gift, 
  Clock, 
  Star,
  Camera,
  ShoppingCart,
  FileText,
  List,
  Settings,
  Shield,
  Globe,
  CreditCard as PaymentIcon,
  Bell,
  Eye,
  Check,
  Trophy,
  Lock,
  Tag,
  Wallet
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';

const Marketplace = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const stats = {
    totalBills: 24,
    totalMoney: "₹1,24,850",
    totalPoints: 1200,
  };

  const featuredDrops = [
    {
      id: 1,
      title: "Amazon ₹200 Off — 100 codes",
      description: "Only 12 left",
      timeLeft: "2h 15m left",
      points: 800,
      value: "≈ ₹8.0",
      gradient: "from-orange-500 to-red-500",
      isLimited: true
    },
    {
      id: 2,
      title: "Zomato 50% off",
      description: "Min ₹300",
      points: 500,
      value: "≈ ₹5.0",
      gradient: "from-teal-500 to-green-500"
    }
  ];

  const categories = [
    { id: 'All', name: 'All', icon: List, color: 'bg-green-500', isActive: true },
    { id: 'Zomato', name: 'Zomato', icon: Gift, color: 'bg-white', isActive: false },
    { id: 'Amazon', name: 'Amazon', icon: ShoppingBag, color: 'bg-white', isActive: false }
  ];

  const availableCoupons = [
    {
      id: 1,
      merchant: 'Zomato',
      offer: '50% off (Min ₹300)',
      description: '2 days left • Min ₹300',
      seller: 'FoodLover99',
      rating: 4.8,
      reviews: 127,
      points: 500,
      value: '≈ ₹5.0',
      tags: ['Instant verify', 'Trusted seller'],
      icon: Gift,
      color: 'bg-green-500'
    },
    {
      id: 2,
      merchant: 'Amazon',
      offer: '₹100 off (Min ₹1000)',
      description: '3 days left • Min ₹1000',
      seller: 'TechDeals99',
      rating: 4.9,
      reviews: 89,
      points: 800,
      value: '≈ ₹8.0',
      tags: ['Instant verify', 'Trusted seller'],
      icon: ShoppingBag,
      color: 'bg-orange-500'
    },
    {
      id: 3,
      merchant: 'Swiggy',
      offer: '₹75 off (Min ₹200)',
      description: '1 day left • Min ₹200',
      seller: 'FoodiePro',
      rating: 4.7,
      reviews: 203,
      points: 300,
      value: '≈ ₹3.0',
      tags: ['Instant verify'],
      icon: Gift,
      color: 'bg-pink-500'
    }
  ];

  const userProfile = {
    name: 'Kaushik Sharma',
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

  return (
    <div className="min-h-screen bg-gray-900">
      <Navbar stats={stats} />
      
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-gray-800 shadow-lg min-h-screen pt-20">
          <div className="p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <ShoppingBag className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-white">Marketplace</h2>
                <p className="text-sm text-gray-400">Coupons & Deals</p>
              </div>
            </div>

            {/* Categories */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-white mb-3">Categories</h3>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-purple-900 text-purple-300'
                      : 'text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  <category.icon className="h-4 w-4" />
                  <span>{category.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 p-8 pt-24">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-white">Marketplace</h1>
                  <p className="text-gray-400">Find the best coupons and deals</p>
                </div>
                <div className="flex items-center space-x-4">
                  <Search className="h-6 w-6 text-gray-400" />
                  <Filter className="h-6 w-6 text-gray-400" />
                  <Menu className="h-6 w-6 text-gray-400" />
                </div>
              </div>
            </div>

            {/* Featured Drops */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-white mb-4">Featured Drops</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {featuredDrops.map((drop) => (
                  <div key={drop.id} className={`bg-gradient-to-r ${drop.gradient} rounded-lg p-6 text-white relative overflow-hidden`}>
                    {drop.isLimited && (
                      <div className="absolute top-4 left-4 bg-white/20 text-white px-3 py-1 rounded-full text-sm font-medium">
                        Limited drop
                      </div>
                    )}
                    <div className="absolute top-4 right-4 text-white/80 text-sm">
                      {drop.timeLeft}
                    </div>
                    
                    <div className="mt-8 mb-4">
                      <h3 className="text-xl font-bold mb-2">{drop.title}</h3>
                      {drop.description && (
                        <p className="text-white/80 text-sm">{drop.description}</p>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div>
                          <div className="text-sm text-white/80">Points required</div>
                          <div className="text-lg font-bold">{drop.points} pts</div>
                        </div>
                        <div>
                          <div className="text-sm text-white/80">Value</div>
                          <div className="text-lg font-bold">{drop.value}</div>
                        </div>
                      </div>
                      <Button className="bg-white text-gray-900 hover:bg-white/90">
                        Claim
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Available Coupons */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white">Available Coupons</h2>
                <span className="text-gray-400">4 found</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableCoupons.map((coupon) => (
                  <div key={coupon.id} className="bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-700 hover:shadow-md transition-shadow">
                    <div className="flex items-start space-x-4 mb-4">
                      <div className={`w-12 h-12 ${coupon.color} rounded-full flex items-center justify-center`}>
                        <coupon.icon className="h-6 w-6 text-white" />
                      </div>
                      
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-white">{coupon.merchant}</h3>
                        <p className="text-sm text-gray-400">{coupon.description}</p>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <h4 className="text-xl font-bold text-white mb-1">{coupon.offer}</h4>
                      <p className="text-sm text-gray-400">{coupon.daysLeft} days left • {coupon.points} pts</p>
                    </div>
                    
                    <div className="flex items-center space-x-2 mb-4">
                      {coupon.tags.map((tag, index) => (
                        <span
                          key={index}
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            tag === 'Instant verify'
                              ? 'bg-green-900 text-green-400'
                              : 'bg-blue-900 text-blue-400'
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-400">
                        by {coupon.seller} <span className="text-yellow-500">★</span> {coupon.rating} ({coupon.reviews})
                      </div>
                      <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Marketplace;
