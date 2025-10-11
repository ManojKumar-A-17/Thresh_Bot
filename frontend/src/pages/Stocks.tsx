import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { FancyInput } from '@/components/ui/FancyInput';
import { GradientButton } from '@/components/ui/GradientButton';
import { SparklineChart } from '@/components/ui/SparklineChart';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { stockService, type Stock } from '@/services/stockService';
import { tradeService } from '@/services/tradeService';
import { useDebounce } from '@/hooks/useDebounce';
import { useInterval } from '@/hooks/useInterval';
import { cn } from '@/lib/utils';
import { 
  Search, 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  BarChart3,
  RefreshCw
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function Stocks() {
  const { user, updateBalance } = useAuth();
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [buyingStocks, setBuyingStocks] = useState<Record<string, boolean>>({});
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const fetchStocks = async (search?: string) => {
    try {
      const stockData = await stockService.getStocks(search);
      setStocks(stockData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching stocks:', error);
      toast({
        title: "Error",
        description: "Failed to load stocks. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleBuyStock = async (stock: Stock) => {
    if (!user) return;
    
    const quantity = quantities[stock.symbol] || 1;
    const totalCost = stock.price * quantity;
    
    if (user.balance < totalCost) {
      toast({
        title: "Insufficient Funds",
        description: `You need $${totalCost.toFixed(2)} but only have $${user.balance.toFixed(2)}.`,
        variant: "destructive",
      });
      return;
    }

    setBuyingStocks(prev => ({ ...prev, [stock.symbol]: true }));

    try {
      await tradeService.buyStock(
        user.id,
        stock.symbol,
        quantity,
        stock.price
      );

      // Deduct from balance
      updateBalance(-totalCost);

      toast({
        title: "Trade Executed",
        description: `Successfully bought ${quantity} shares of ${stock.symbol} at $${stock.price.toFixed(2)}.`,
      });

      // Reset quantity for this stock
      setQuantities(prev => ({ ...prev, [stock.symbol]: 1 }));
    } catch (error) {
      console.error('Error buying stock:', error);
      toast({
        title: "Error",
        description: "Failed to execute buy order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setBuyingStocks(prev => ({ ...prev, [stock.symbol]: false }));
    }
  };

  const handleQuantityChange = (symbol: string, value: string) => {
    const quantity = parseInt(value) || 1;
    setQuantities(prev => ({ ...prev, [symbol]: Math.max(1, quantity) }));
  };

  const refreshPrices = () => {
    setLoading(true);
    fetchStocks(debouncedSearchTerm).finally(() => setLoading(false));
  };

  // Initial load
  useEffect(() => {
    setLoading(true);
    fetchStocks().finally(() => setLoading(false));
  }, []);

  // Search
  useEffect(() => {
    fetchStocks(debouncedSearchTerm);
  }, [debouncedSearchTerm]);

  // Auto-refresh every 30 seconds
  useInterval(() => {
    fetchStocks(debouncedSearchTerm);
  }, 30000);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div className="text-center space-y-4 animate-fade-in">
          <h1 className="text-4xl font-bold">
            <span className="bg-gradient-primary bg-clip-text text-transparent">Stock Market</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Real-time stock prices • Live market data • Instant trading
          </p>
        </div>

        {/* Search and Refresh */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between animate-slide-up">
          <div className="w-full max-w-md">
            <FancyInput
              id="search"
              label=""
              placeholder="Search stocks by symbol or name..."
              icon={Search}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-card/50"
            />
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-sm text-muted-foreground">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
            <GradientButton
              variant="primary"
              size="sm"
              onClick={refreshPrices}
              disabled={loading}
              className="flex items-center space-x-2"
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              <span>Refresh</span>
            </GradientButton>
          </div>
        </div>

        {/* Stocks Table */}
        <div className="glass rounded-xl overflow-hidden animate-scale-in">
          <div className="p-6 border-b border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <BarChart3 className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-semibold">Live Stock Prices</h2>
              </div>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                <span>Live Data</span>
              </div>
            </div>
          </div>

          {loading && stocks.length === 0 ? (
            <LoadingSkeleton variant="table" />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-card/95 backdrop-blur-sm">
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead>Symbol</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Change</TableHead>
                    <TableHead>Open</TableHead>
                    <TableHead>High</TableHead>
                    <TableHead>Low</TableHead>
                    <TableHead>Chart</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stocks.map((stock, index) => {
                    const quantity = quantities[stock.symbol] || 1;
                    const totalCost = stock.price * quantity;
                    const canAfford = user && user.balance >= totalCost;
                    const isPositive = stock.change >= 0;

                    return (
                      <TableRow 
                        key={stock.symbol}
                        className="border-border hover:bg-card/50 transition-colors animate-fade-in"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <TableCell className="font-mono font-bold text-primary">
                          {stock.symbol}
                        </TableCell>
                        
                        <TableCell className="font-medium max-w-[200px] truncate">
                          {stock.name}
                        </TableCell>
                        
                        <TableCell className="font-mono text-lg font-semibold">
                          ${stock.price.toFixed(2)}
                        </TableCell>
                        
                        <TableCell>
                          <div className={cn(
                            "flex items-center space-x-1",
                            isPositive ? "text-success" : "text-danger"
                          )}>
                            {isPositive ? (
                              <TrendingUp className="h-4 w-4" />
                            ) : (
                              <TrendingDown className="h-4 w-4" />
                            )}
                            <div className="font-mono">
                              <div>{isPositive ? '+' : ''}${stock.change.toFixed(2)}</div>
                              <div className="text-xs">
                                {isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        
                        <TableCell className="font-mono text-muted-foreground">
                          ${stock.open.toFixed(2)}
                        </TableCell>
                        
                        <TableCell className="font-mono text-success">
                          ${stock.high.toFixed(2)}
                        </TableCell>
                        
                        <TableCell className="font-mono text-danger">
                          ${stock.low.toFixed(2)}
                        </TableCell>
                        
                        <TableCell>
                          <SparklineChart
                            data={stock.priceHistory}
                            color={isPositive ? 'success' : 'danger'}
                            className="w-16 h-8"
                          />
                        </TableCell>
                        
                        <TableCell>
                          <input
                            type="number"
                            min="1"
                            max="10000"
                            value={quantity}
                            onChange={(e) => handleQuantityChange(stock.symbol, e.target.value)}
                            className="w-20 px-2 py-1 text-sm glass rounded border border-border bg-input/50 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50"
                          />
                        </TableCell>
                        
                        <TableCell>
                          <div className="font-mono font-semibold">
                            <div>${totalCost.toFixed(2)}</div>
                            {!canAfford && (
                              <div className="text-xs text-danger">Insufficient funds</div>
                            )}
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <GradientButton
                            variant="success"
                            size="sm"
                            onClick={() => handleBuyStock(stock)}
                            disabled={!canAfford || buyingStocks[stock.symbol]}
                            loading={buyingStocks[stock.symbol]}
                            className="whitespace-nowrap"
                          >
                            <DollarSign className="h-4 w-4 mr-1" />
                            Buy
                          </GradientButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          {!loading && stocks.length === 0 && (
            <div className="p-12 text-center">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No stocks found</h3>
              <p className="text-muted-foreground">
                {searchTerm ? `No results for "${searchTerm}"` : 'Unable to load stock data'}
              </p>
            </div>
          )}
        </div>

        {/* Account Balance */}
        <div className="glass rounded-xl p-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <DollarSign className="h-6 w-6 text-accent" />
              <div>
                <h3 className="text-lg font-semibold">Account Balance</h3>
                <p className="text-sm text-muted-foreground">Available for trading</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-accent">
                ${user?.balance?.toLocaleString() || '0.00'}
              </div>
              <a 
                href="/add-funds" 
                className="text-sm text-primary hover:text-primary-glow underline"
              >
                Add funds
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}