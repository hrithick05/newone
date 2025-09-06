import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Calendar, 
  LogIn, 
  Edit3, 
  Save, 
  X, 
  Camera,
  Bell,
  CreditCard as PaymentIcon,
  Shield,
  Globe,
  Settings,
  Check,
  Trophy,
  List,
  ShoppingCart,
  FileText,
  Wallet,
  Tag,
  Lock,
  Eye,
  Gift,
  ShoppingBag
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, logout } = useAuth();

  const stats = {
    totalBills: 24,
    totalMoney: "₹1,24,850",
    totalPoints: 1200,
  };

  const userProfile = {
    name: user?.name || 'User',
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
    ],
    wallet: {
      points: 1200,
      couponWallet: 3,
      pendingEscrow: 800
    }
  };

  const settingsItems = [
    { name: 'Notifications', icon: Bell, description: 'Manage your notification preferences' },
    { name: 'Payment Methods', icon: PaymentIcon, description: 'Add or update payment methods' },
    { name: 'Privacy & Permissions', icon: Shield, description: 'Control your privacy settings' },
    { name: 'Security', icon: Shield, description: 'Manage your account security' },
    { name: 'Language', icon: Globe, description: 'Change your language preference' }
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
                <User className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-white">{user?.name || 'User'}</h2>
                <p className="text-sm text-gray-400">Profile Settings</p>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                <span className="text-sm text-gray-300">Points</span>
                <span className="font-semibold text-purple-400">{userProfile.points}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                <span className="text-sm text-gray-300">Listings</span>
                <span className="font-semibold text-purple-400">{userProfile.activity[0].count}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                <span className="text-sm text-gray-300">Claims</span>
                <span className="font-semibold text-purple-400">{userProfile.activity[1].count}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 p-8 pt-24">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">Profile</h1>
              <p className="text-gray-400">Manage your account and preferences</p>
            </div>

            {/* User Profile Section */}
            <div className="bg-gray-800 rounded-lg p-6 mb-6 shadow-sm border border-gray-700">
              <div className="flex items-center space-x-4 mb-6">
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-2xl">{userProfile.name.charAt(0).toUpperCase()}</span>
                  </div>
                  <button className="absolute -bottom-1 -right-1 w-6 h-6 bg-gray-600 rounded-full flex items-center justify-center hover:bg-gray-500 transition-colors">
                    <Camera className="h-3 w-3 text-gray-300" />
                  </button>
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-white">{userProfile.name}</h2>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded-full text-xs">
                      Unverified
                    </span>
                    <span className="text-sm text-gray-400">
                      Member since {userProfile.memberSince}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-purple-400">{userProfile.points} pts</div>
                    <div className="text-sm text-gray-400">≈ {userProfile.pointsValue}</div>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-3 mb-6">
                <Button className="bg-purple-600 hover:bg-purple-700 text-white flex-1">
                  Redeem
                </Button>
                <Button variant="outline" className="flex-1 border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white">
                  Top-up
                </Button>
              </div>

              {/* KYC Banner */}
              <div className="bg-purple-900 border border-purple-700 rounded-lg p-4 mb-6">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-white text-xs font-bold">i</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-purple-300 mb-1">Complete KYC</h3>
                    <p className="text-sm text-purple-200 mb-3">
                      Complete KYC to cash out points above ₹2,000 and list high-value coupons.
                    </p>
                    <Button className="bg-purple-600 hover:bg-purple-700 text-white text-sm">
                      Start KYC
                    </Button>
                  </div>
                </div>
              </div>

              {/* Wallet Cards */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-gray-700 border border-gray-600 rounded-lg p-4 text-center">
                  <Wallet className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                  <div className="text-sm text-gray-300 mb-1">Wallet</div>
                  <div className="text-lg font-bold text-white">{userProfile.wallet.points} pts</div>
                  <Button className="bg-purple-600 hover:bg-purple-700 text-white text-xs mt-2 w-full">
                    Redeem
                  </Button>
                </div>
                <div className="bg-gray-700 border border-gray-600 rounded-lg p-4 text-center">
                  <Tag className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                  <div className="text-sm text-gray-300 mb-1">Coupon Wallet</div>
                  <div className="text-lg font-bold text-white">Saved: {userProfile.wallet.couponWallet}</div>
                  <Button className="bg-purple-600 hover:bg-purple-700 text-white text-xs mt-2 w-full">
                    View
                  </Button>
                </div>
                <div className="bg-gray-700 border border-gray-600 rounded-lg p-4 text-center">
                  <Lock className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                  <div className="text-sm text-gray-300 mb-1">Pending Escrow</div>
                  <div className="text-lg font-bold text-white">Escrow: {userProfile.wallet.pendingEscrow} pts</div>
                  <Button className="bg-purple-600 hover:bg-purple-700 text-white text-xs mt-2 w-full">
                    Claims
                  </Button>
                </div>
              </div>

              {/* Badges & Reputation */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-white mb-3">Badges & Reputation</h3>
                <div className="flex space-x-3">
                  {userProfile.badges.map((badge, index) => (
                    <div key={index} className={`${badge.color} text-white px-4 py-2 rounded-full text-sm font-medium flex items-center space-x-2`}>
                      <badge.icon className="h-4 w-4" />
                      <span>{badge.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Activity */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Activity</h3>
                <div className="grid grid-cols-2 gap-3">
                  {userProfile.activity.map((item, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-gray-700 rounded-lg">
                      <item.icon className={`h-5 w-5 ${item.color}`} />
                      <div className="flex-1">
                        <div className="text-sm font-medium text-white">{item.name}</div>
                      </div>
                      {item.count > 0 && (
                        <div className="bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                          {item.count}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Settings & Security */}
            <div className="bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-4">Settings & Security</h3>
              <div className="space-y-1">
                {settingsItems.map((item, index) => (
                  <button
                    key={index}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <item.icon className="h-5 w-5 text-gray-400" />
                      <div className="text-left">
                        <div className="font-medium text-white">{item.name}</div>
                        <div className="text-sm text-gray-400">{item.description}</div>
                      </div>
                    </div>
                    <span className="text-gray-400">›</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Profile;


