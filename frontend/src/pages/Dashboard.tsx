import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { PLSummary } from '@/components/ui/PLSummary';
import { TradesTable } from '@/components/ui/TradesTable';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { tradeService, type Trade, type PortfolioSummary } from '@/services/tradeService';
import { stockService } from '@/services/stockService';
import { useInterval } from '@/hooks/useInterval';
import { toast } from '@/hooks/use-toast';
import { TrendingUp, DollarSign, Activity, Users } from 'lucide-react';

export default function Dashboard() {
  const { user, updateUser } = useAuth();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
  const [currentPrices, setCurrentPrices] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  const fetchTrades = async () => {
    if (!user) return;

    try {
      const userTrades = await tradeService.getUserTrades(user.id);
      setTrades(userTrades);
    } catch (error) {
      console.error('Error fetching trades:', error);
      toast({
        title: "Error",
        description: "Failed to load your trades. Please try again.",
        variant: "destructive",
      });
    }
  };

  const fetchCurrentPrices = async () => {
    try {
      const stocks = await stockService.getStocks();
      const prices: Record<string, number> = {};
      
      stocks.forEach(stock => {
        prices[stock.symbol] = stock.price;
      });
      
      setCurrentPrices(prices);
    } catch (error) {
      console.error('Error fetching prices:', error);
    }
  };

  const fetchPortfolioSummary = async () => {
    if (!user) return;

    try {
      const summary = await tradeService.getPortfolioSummary(user.id, currentPrices);
      setPortfolio(summary);
    } catch (error) {
      console.error('Error fetching portfolio summary:', error);
    }
  };

  const handleSellTrade = async (tradeId: string, currentPrice: number) => {
    try {
      // Always refresh trades before attempting to sell to avoid stale Sell button
      await fetchTrades();
      const updatedTrade = await tradeService.sellStock(tradeId, currentPrice);
      // Refresh trades again after selling
      await fetchTrades();
      // Update user's trade count and balance
      if (user) {
        updateUser({ tradesCount: user.tradesCount + 1 });
        try {
          const balRes = await fetch(`http://localhost:3000/api/auth/balance/${user.id}`);
          if (balRes.ok) {
            const balData = await balRes.json();
            updateUser({ balance: balData.balance });
          }
        } catch (e) {}
      }
      toast({
        title: "Trade Executed",
        description: `Successfully sold ${updatedTrade.symbol} position.`,
      });
      await fetchPortfolioSummary();
    } catch (error) {
      // If error is 'Trade not OPEN', refresh trades to hide Sell button
      if (error instanceof Error && error.message === 'Trade not OPEN') {
        await fetchTrades();
      }
      console.error('Error selling trade:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to execute sell order. Please try again.",
        variant: "destructive",
      });
    }
  // Helper: fetch and update balance after buy
  const fetchAndUpdateBalance = async () => {
    if (user) {
      try {
        const balRes = await fetch(`http://localhost:3000/api/auth/balance/${user.id}`);
        if (balRes.ok) {
          const balData = await balRes.json();
          updateUser({ balance: balData.balance });
        }
      } catch {}
    }
  };

  // Example: If you have a buy handler, call fetchAndUpdateBalance after a buy as well
  // const handleBuyTrade = async (...) => {
  //   ...
  //   await fetchAndUpdateBalance();
  // };
  };

  // Initial data load
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      await Promise.all([
        fetchTrades(),
        fetchCurrentPrices(),
      ]);
      setLoading(false);
    };

    loadInitialData();
  }, [user]);

  // Update portfolio summary when prices or trades change
  useEffect(() => {
    if (Object.keys(currentPrices).length > 0) {
      fetchPortfolioSummary();
    }
  }, [currentPrices, trades, user]);

  // Auto-refresh prices every 30 seconds
  useInterval(() => {
    fetchCurrentPrices();
  }, 30000);

  // Periodically refresh trades, portfolio, and balance to reflect automation activity
  useInterval(() => {
    fetchTrades();
    // fetchPortfolioSummary depends on latest prices; still safe to call periodically
    fetchPortfolioSummary();
    // Also refresh balance from backend in case it changed server-side
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    (async () => {
      if (user) {
        try {
          const balRes = await fetch(`http://localhost:3000/api/auth/balance/${user.id}`);
          if (balRes.ok) {
            const balData = await balRes.json();
            updateUser({ balance: balData.balance });
          }
        } catch {}
      }
    })();
  }, 60000);

  const openTrades = trades.filter(trade => trade.status === 'OPEN').length;
  const totalInvested = portfolio?.totalInvested || 0;

  const statsCards = [
    {
      title: 'Total Invested',
      value: `$${totalInvested.toLocaleString()}`,
      icon: DollarSign,
      color: 'primary'
    },
    {
      title: 'Open Positions',
      value: openTrades.toString(),
      icon: Activity,
      color: 'success'
    },
    {
      title: 'Total Trades',
      value: user?.tradesCount?.toString() || '0',
      icon: TrendingUp,
      color: 'accent'
    },
    {
      title: 'Account Balance',
      value: `$${user?.balance?.toLocaleString() || '0'}`,
      icon: Users,
      color: 'primary'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8 space-y-8">
          <LoadingSkeleton variant="card" className="h-64" />
          <LoadingSkeleton variant="table" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Welcome Header */}
        <div className="text-center space-y-4 animate-fade-in">
          <h1 className="text-4xl font-bold">
            Welcome back, <span className="bg-gradient-primary bg-clip-text text-transparent">{user?.firstName}</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Here's your portfolio overview and recent trading activity
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-slide-up">
          {statsCards.map((stat, index) => (
            <div 
              key={stat.title}
              className="glass rounded-xl p-6 space-y-4 hover:shadow-glow transition-all duration-300"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center space-x-3">
                <div className={`bg-gradient-${stat.color} rounded-lg p-3`}>
                  <stat.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Portfolio Summary */}
        {portfolio && (
          <div className="animate-scale-in">
            <PLSummary
              totalInvested={portfolio.totalInvested}
              realizedPnL={portfolio.realizedPnL}
              unrealizedPnL={portfolio.unrealizedPnL}
              totalPnL={portfolio.totalPnL}
              totalPnLPercent={portfolio.totalPnLPercent}
            />
          </div>
        )}

        {/* Trades Table */}
        <div className="animate-slide-up">
          <TradesTable
            trades={trades}
            currentPrices={currentPrices}
            onSellTrade={handleSellTrade}
            loading={false}
          />
        </div>

        {/* Quick Actions */}
        <div className="glass rounded-xl p-6 animate-fade-in">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a 
              href="/stocks" 
              className="flex items-center space-x-3 p-4 glass-highlight rounded-lg hover:shadow-glow transition-all duration-300 group"
            >
              <TrendingUp className="h-8 w-8 text-primary group-hover:scale-110 transition-transform" />
              <div>
                <h3 className="font-semibold">Browse Stocks</h3>
                <p className="text-sm text-muted-foreground">View real-time prices</p>
              </div>
            </a>
            
            <a 
              href="/buy" 
              className="flex items-center space-x-3 p-4 glass-highlight rounded-lg hover:shadow-glow transition-all duration-300 group"
            >
              <Activity className="h-8 w-8 text-success group-hover:scale-110 transition-transform" />
              <div>
                <h3 className="font-semibold">Place Order</h3>
                <p className="text-sm text-muted-foreground">Buy stocks quickly</p>
              </div>
            </a>
            
            <a 
              href="/add-funds" 
              className="flex items-center space-x-3 p-4 glass-highlight rounded-lg hover:shadow-glow transition-all duration-300 group"
            >
              <DollarSign className="h-8 w-8 text-accent group-hover:scale-110 transition-transform" />
              <div>
                <h3 className="font-semibold">Add Funds</h3>
                <p className="text-sm text-muted-foreground">Deposit money</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}