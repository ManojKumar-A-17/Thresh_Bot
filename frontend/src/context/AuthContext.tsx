import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from '@/hooks/use-toast';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  aadharNo: string;
  balance: number;
  tradesCount: number;
  lastLogin: Date;
  token?: string; // JWT token for authentication
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (userData: Omit<User, 'id' | 'balance' | 'tradesCount' | 'lastLogin'> & { password: string }) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  updateBalance: (amount: number) => void;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored user data on mount
    const storedUser = localStorage.getItem('ai-stock-agent-user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        const initialUser = {
          ...parsedUser,
          lastLogin: new Date(parsedUser.lastLogin)
        };
        setUser(initialUser);

        // Refresh balance from backend to pick up server-side changes (e.g., monitor auto-sells)
        (async () => {
          try {
            const balRes = await fetch(`http://localhost:3000/api/auth/balance/${initialUser.id}`);
            if (balRes.ok) {
              const balData = await balRes.json();
              const refreshed = { ...initialUser, balance: balData.balance };
              setUser(refreshed);
              localStorage.setItem('ai-stock-agent-user', JSON.stringify(refreshed));
            }
          } catch (e) {
            // ignore failures silently
          }
        })();
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('ai-stock-agent-user');
      }
    }
    setIsLoading(false);
  }, []);

  // Poll balance periodically while user is signed in to reflect server-side updates
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`http://localhost:3000/api/auth/balance/${user.id}`);
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && data.balance !== undefined && data.balance !== user.balance) {
            const updated = { ...user, balance: data.balance };
            setUser(updated);
            localStorage.setItem('ai-stock-agent-user', JSON.stringify(updated));
          }
        }
      } catch (e) {
        // ignore polling errors
      }
    }, 60000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [user]);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (response.ok) {
        // Fetch balance from backend
        let balance = 0;
        try {
          const balRes = await fetch(`http://localhost:3000/api/auth/balance/${data.id}`);
          if (balRes.ok) {
            const balData = await balRes.json();
            balance = balData.balance;
          }
        } catch {}
        const userData: User = {
          id: data.id,
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: '',
          address: '',
          aadharNo: '',
          balance,
          tradesCount: 0,
          lastLogin: new Date(),
          token: data.token, // Store the JWT token
        };
        setUser(userData);
        localStorage.setItem('ai-stock-agent-user', JSON.stringify(userData));
        
        // Store token separately for easier access
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        toast({
          title: "Welcome back!",
          description: `Hello ${userData.firstName}, you're successfully logged in.`,
        });
        return true;
      } else {
        toast({
          title: "Login failed",
          description: data.message || "Invalid email or password. Please try again.",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "Login error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (userData: Omit<User, 'id' | 'balance' | 'tradesCount' | 'lastLogin'> & { password: string }): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await fetch('http://localhost:3000/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          password: userData.password,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        const newUser: User = {
          id: data.id,
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: userData.phone,
          address: userData.address,
          aadharNo: userData.aadharNo,
          balance: data.balance || 0,
          tradesCount: 0,
          lastLogin: new Date(),
          token: data.token, // Store the JWT token
        };
        setUser(newUser);
        localStorage.setItem('ai-stock-agent-user', JSON.stringify(newUser));
        
        // Store token separately for easier access
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        toast({
          title: "Account created!",
          description: `Welcome ${newUser.firstName}! Your account has been created successfully.`,
        });
        return true;
      } else {
        toast({
          title: "Signup failed",
          description: data.message || "An account with this email may already exist.",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "Signup error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ai-stock-agent-user');
    localStorage.removeItem('token'); // Remove the token
    toast({
      title: "Logged out",
      description: "You have been successfully logged out.",
    });
  };

  const updateBalance = async (amount: number) => {
    if (user) {
      try {
        const response = await fetch(`http://localhost:3000/api/auth/balance/${user.id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount }),
        });
        if (response.ok) {
          const data = await response.json();
          const updatedUser = { ...user, balance: data.balance };
          setUser(updatedUser);
          localStorage.setItem('ai-stock-agent-user', JSON.stringify(updatedUser));
        } else {
          toast({ title: 'Balance update failed', description: 'Could not update balance.', variant: 'destructive' });
        }
      } catch {
        toast({ title: 'Balance update error', description: 'Could not update balance.', variant: 'destructive' });
      }
    }
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('ai-stock-agent-user', JSON.stringify(updatedUser));
      
      // Also update in users array
      const users = JSON.parse(localStorage.getItem('ai-stock-agent-users') || '[]');
      const userIndex = users.findIndex((u: any) => u.id === user.id);
      if (userIndex !== -1) {
        users[userIndex] = { ...users[userIndex], ...userData };
        localStorage.setItem('ai-stock-agent-users', JSON.stringify(users));
      }
    }
  };

  const value: AuthContextType = {
    user,
    login,
    signup,
    logout,
    isAuthenticated: !!user,
    isLoading,
    updateBalance,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};