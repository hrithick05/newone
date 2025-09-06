import React, { useState, useEffect } from 'react';
import { Search, Filter, MoreVertical, Edit, Trash2, Eye, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';

interface User {
  id: string;
  username?: string;
  email: string;
  name: string;
  avatar?: string;
  subscription: {
    plan: string;
    status: string;
  };
  isActive: boolean;
  lastLogin?: string;
  loginCount: number;
  createdAt: string;
}

const UserManagement = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPlan, setFilterPlan] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const { toast } = useToast();
  const { user } = useAuth();

  // Mock data for demonstration
  useEffect(() => {
    const mockUsers: User[] = [
      {
        id: '1',
        username: 'john_doe',
        email: 'john@example.com',
        name: 'John Doe',
        subscription: { plan: 'premium', status: 'active' },
        isActive: true,
        lastLogin: '2024-01-15T10:30:00Z',
        loginCount: 45,
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: '2',
        username: 'jane_smith',
        email: 'jane@example.com',
        name: 'Jane Smith',
        subscription: { plan: 'standard', status: 'active' },
        isActive: true,
        lastLogin: '2024-01-14T15:45:00Z',
        loginCount: 23,
        createdAt: '2024-01-05T00:00:00Z'
      },
      {
        id: '3',
        username: 'bob_wilson',
        email: 'bob@example.com',
        name: 'Bob Wilson',
        subscription: { plan: 'basic', status: 'inactive' },
        isActive: false,
        lastLogin: '2024-01-10T09:20:00Z',
        loginCount: 12,
        createdAt: '2024-01-10T00:00:00Z'
      },
      {
        id: '4',
        email: 'alice@example.com',
        name: 'Alice Johnson',
        subscription: { plan: 'free', status: 'active' },
        isActive: true,
        lastLogin: '2024-01-13T14:15:00Z',
        loginCount: 8,
        createdAt: '2024-01-12T00:00:00Z'
      }
    ];

    setUsers(mockUsers);
    setFilteredUsers(mockUsers);
    setIsLoading(false);
  }, []);

  // Filter users based on search and filters
  useEffect(() => {
    let filtered = users;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.username && user.username.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(user => 
        filterStatus === 'active' ? user.isActive : !user.isActive
      );
    }

    // Plan filter
    if (filterPlan !== 'all') {
      filtered = filtered.filter(user => user.subscription.plan === filterPlan);
    }

    setFilteredUsers(filtered);
  }, [users, searchTerm, filterStatus, filterPlan]);

  const handleSelectUser = (userId: string) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(user => user.id));
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      // Here you would make an API call to delete the user
      setUsers(prev => prev.filter(user => user.id !== userId));
      toast({
        title: "User Deleted",
        description: "User has been successfully deleted.",
      });
    } catch (error) {
      toast({
        title: "Delete Failed",
        description: "Failed to delete user. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleBulkDelete = async () => {
    try {
      // Here you would make an API call to delete multiple users
      setUsers(prev => prev.filter(user => !selectedUsers.includes(user.id)));
      setSelectedUsers([]);
      toast({
        title: "Users Deleted",
        description: `${selectedUsers.length} users have been successfully deleted.`,
      });
    } catch (error) {
      toast({
        title: "Bulk Delete Failed",
        description: "Failed to delete users. Please try again.",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 'text-green-500' : 'text-red-500';
  };

  const getPlanColor = (plan: string) => {
    const colors = {
      free: 'bg-gray-500',
      basic: 'bg-blue-500',
      standard: 'bg-purple-500',
      premium: 'bg-gold-500'
    };
    return colors[plan as keyof typeof colors] || 'bg-gray-500';
  };

  const stats = {
    totalBills: 24,
    totalMoney: "₹1,24,850",
    totalPoints: 1248,
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-animated flex items-center justify-center">
        <div className="card-glass p-8 text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-animated">
      <Navbar stats={stats} />
      
      <main className="container mx-auto px-4 pt-24 pb-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">User Management</h1>
                <p className="text-muted-foreground">Manage all users and their accounts</p>
              </div>
              <Button className="btn-neon">
                <UserPlus className="h-4 w-4 mr-2" />
                Add User
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="card-glass p-6">
              <h3 className="text-2xl font-bold text-foreground">{users.length}</h3>
              <p className="text-muted-foreground">Total Users</p>
            </div>
            <div className="card-glass p-6">
              <h3 className="text-2xl font-bold text-green-500">
                {users.filter(u => u.isActive).length}
              </h3>
              <p className="text-muted-foreground">Active Users</p>
            </div>
            <div className="card-glass p-6">
              <h3 className="text-2xl font-bold text-blue-500">
                {users.filter(u => u.subscription.plan === 'premium').length}
              </h3>
              <p className="text-muted-foreground">Premium Users</p>
            </div>
            <div className="card-glass p-6">
              <h3 className="text-2xl font-bold text-purple-500">
                {users.reduce((sum, u) => sum + u.loginCount, 0)}
              </h3>
              <p className="text-muted-foreground">Total Logins</p>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="card-glass p-6 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-neon pl-10 w-full"
                  />
                </div>
              </div>
              
              <div className="flex gap-4">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="input-neon"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                
                <select
                  value={filterPlan}
                  onChange={(e) => setFilterPlan(e.target.value)}
                  className="input-neon"
                >
                  <option value="all">All Plans</option>
                  <option value="free">Free</option>
                  <option value="basic">Basic</option>
                  <option value="standard">Standard</option>
                  <option value="premium">Premium</option>
                </select>
              </div>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedUsers.length > 0 && (
            <div className="card-glass p-4 mb-6 bg-red-500/10 border-red-500/20">
              <div className="flex items-center justify-between">
                <span className="text-foreground">
                  {selectedUsers.length} user(s) selected
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleBulkDelete}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Selected
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Users Table */}
          <div className="card-glass overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/20">
                  <tr>
                    <th className="p-4 text-left">
                      <input
                        type="checkbox"
                        checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                        onChange={handleSelectAll}
                        className="rounded"
                      />
                    </th>
                    <th className="p-4 text-left text-foreground font-medium">User</th>
                    <th className="p-4 text-left text-foreground font-medium">Email</th>
                    <th className="p-4 text-left text-foreground font-medium">Plan</th>
                    <th className="p-4 text-left text-foreground font-medium">Status</th>
                    <th className="p-4 text-left text-foreground font-medium">Last Login</th>
                    <th className="p-4 text-left text-foreground font-medium">Logins</th>
                    <th className="p-4 text-left text-foreground font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-t border-border hover:bg-muted/10">
                      <td className="p-4">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={() => handleSelectUser(user.id)}
                          className="rounded"
                        />
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          {user.avatar ? (
                            <img
                              src={user.avatar}
                              alt={user.name}
                              className="w-10 h-10 rounded-full"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
                              <span className="text-sm font-bold text-primary-foreground">
                                {user.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-foreground">{user.name}</p>
                            {user.username && (
                              <p className="text-sm text-muted-foreground">@{user.username}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-muted-foreground">{user.email}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getPlanColor(user.subscription.plan)}`}>
                          {user.subscription.plan.charAt(0).toUpperCase() + user.subscription.plan.slice(1)}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`font-medium ${getStatusColor(user.isActive)}`}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {user.lastLogin ? formatDate(user.lastLogin) : 'Never'}
                      </td>
                      <td className="p-4 text-muted-foreground">{user.loginCount}</td>
                      <td className="p-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteUser(user.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {filteredUsers.length === 0 && (
            <div className="card-glass p-8 text-center">
              <p className="text-muted-foreground">No users found matching your criteria.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default UserManagement;


