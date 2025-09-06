import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Receipt, Coins, Wallet, Crown, ShoppingBag, User, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface NavbarProps {
  stats: {
    totalBills: number;
    totalMoney: string;
    totalPoints: number;
  };
}

const Navbar = ({ stats }: NavbarProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { logout, user } = useAuth();
  const [subscription, setSubscription] = useState(null);

  // Fetch subscription data
  useEffect(() => {
    const fetchSubscription = async () => {
      if (!user) return;
      
      try {
        const response = await fetch('http://localhost:8000/api/users/subscription', {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          setSubscription(data);
        }
      } catch (error) {
        console.error('Error fetching subscription in Navbar:', error);
      }
    };

    fetchSubscription();
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
      localStorage.removeItem('subscription'); // Remove demo subscription data
      toast({
        title: "Logged out successfully",
        description: "See you again soon!",
      });
    } catch (error) {
      toast({
        title: "Logout failed",
        description: "An error occurred during logout",
        variant: "destructive",
      });
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-glass border-b border-glass-border backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div 
          className="flex items-center space-x-3 cursor-pointer"
          onClick={() => navigate('/home')}
        >
          <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
            <span className="text-sm font-bold text-primary-foreground">B</span>
          </div>
          <span className="text-xl font-bold text-foreground">Bills Manager</span>
        </div>

        {/* Stats */}
        <div className="hidden md:flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <Receipt className="h-5 w-5 text-neon-purple" />
            <div>
              <p className="text-xs text-muted-foreground">Total Bills</p>
              <p className="text-sm font-semibold text-foreground">{stats.totalBills}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Wallet className="h-5 w-5 text-neon-pink" />
            <div>
              <p className="text-xs text-muted-foreground">Money</p>
              <p className="text-sm font-semibold text-foreground">{stats.totalMoney}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Coins className="h-5 w-5 text-neon-cyan" />
            <div>
              <p className="text-xs text-muted-foreground">Points</p>
              <p className="text-sm font-semibold text-foreground">{stats.totalPoints}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-4">
          <Button
            onClick={() => navigate('/dashboard')}
            variant="ghost"
            className="text-muted-foreground hover:text-foreground transition-colors flex items-center space-x-1"
          >
            <Home className="h-4 w-4" />
            <span>Dashboard</span>
          </Button>
          
          <Button
            onClick={() => navigate('/bills')}
            variant="ghost"
            className="text-muted-foreground hover:text-foreground transition-colors flex items-center space-x-1"
          >
            <Receipt className="h-4 w-4" />
            <span>Bills</span>
          </Button>
          
          <Button
            onClick={() => navigate('/marketplace')}
            variant="ghost"
            className="text-muted-foreground hover:text-foreground transition-colors flex items-center space-x-1"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Marketplace</span>
          </Button>
          
          <Button
            onClick={() => navigate('/subscription')}
            variant="ghost"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Plans
          </Button>

          {/* User Profile Dropdown */}
          {user && (
            <div className="flex items-center space-x-2">
              <Button
                onClick={() => navigate('/profile')}
                variant="ghost"
                className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <User className="h-4 w-4" />
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-8 h-8 rounded-full border-2 border-neon-purple"
                  />
                ) : (
                  <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-primary-foreground">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <span className="hidden md:block text-sm font-medium">
                  {user.name}
                </span>
              </Button>
            </div>
          )}

          {/* Premium Features Link */}
          {user && subscription?.isPremium && (
            <Button
              onClick={() => navigate('/subscription')}
              variant="ghost"
              className="text-muted-foreground hover:text-foreground transition-colors flex items-center space-x-1"
            >
              <Crown className="h-4 w-4 text-yellow-500" />
              <span>Premium</span>
            </Button>
          )}
          
          <Button
            onClick={handleLogout}
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground transition-colors"
            title="Logout"
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Mobile Stats */}
      <div className="md:hidden border-t border-glass-border bg-background-secondary/50">
        <div className="container mx-auto px-4 py-2 flex justify-around">
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Bills</p>
            <p className="text-sm font-semibold text-foreground">{stats.totalBills}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Money</p>
            <p className="text-sm font-semibold text-foreground">{stats.totalMoney}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Points</p>
            <p className="text-sm font-semibold text-foreground">{stats.totalPoints}</p>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;