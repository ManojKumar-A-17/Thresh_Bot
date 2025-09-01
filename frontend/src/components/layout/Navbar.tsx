import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { GradientButton } from '@/components/ui/GradientButton';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  TrendingUp, 
  ShoppingCart, 
  Plus, 
  User, 
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const navigationItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Stocks', href: '/stocks', icon: TrendingUp },
  { name: 'Buy', href: '/buy', icon: ShoppingCart },
  { name: 'Add Funds', href: '/add-funds', icon: Plus },
  { name: 'Automation', href: '/automation', icon: Menu },
  { name: 'Profile', href: '/profile', icon: User },
];

export const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActivePath = (path: string) => location.pathname === path;

  if (!isAuthenticated) {
    return (
      <nav className="glass border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-gradient-primary rounded-lg p-2">
                <TrendingUp className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                ThreshBot
              </span>
            </Link>

            <div className="flex items-center space-x-4">
              <Link to="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link to="/signup">
                <GradientButton variant="primary">Get Started</GradientButton>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="glass border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center space-x-2">
            <div className="bg-gradient-primary rounded-lg p-2">
              <TrendingUp className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              ThreshBot
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navigationItems.map((item) => (
              <Link key={item.name} to={item.href}>
                <Button
                  variant={isActivePath(item.href) ? "default" : "ghost"}
                  className={cn(
                    "flex items-center space-x-2 transition-all duration-200",
                    isActivePath(item.href) && "bg-primary/10 text-primary"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Button>
              </Link>
            ))}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="text-sm text-muted-foreground">
              Balance: <span className="font-semibold text-foreground">${user?.balance?.toFixed(2) || '0.00'}</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="glass rounded-full p-2">
                <User className="h-4 w-4" />
              </div>
              <span className="text-sm font-medium">{user?.firstName}</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              className="text-muted-foreground hover:text-foreground"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border mt-2 pt-4 pb-4 space-y-2">
            {navigationItems.map((item) => (
              <Link 
                key={item.name} 
                to={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Button
                  variant={isActivePath(item.href) ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start space-x-2",
                    isActivePath(item.href) && "bg-primary/10 text-primary"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Button>
              </Link>
            ))}
            
            <div className="pt-4 border-t border-border space-y-2">
              <div className="px-3 text-sm text-muted-foreground">
                Balance: <span className="font-semibold text-foreground">${user?.balance?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="px-3 text-sm">
                <span className="font-medium">{user?.firstName} {user?.lastName}</span>
              </div>
              <Button
                variant="ghost"
                className="w-full justify-start space-x-2 text-muted-foreground hover:text-foreground"
                onClick={() => {
                  logout();
                  setIsMobileMenuOpen(false);
                }}
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};