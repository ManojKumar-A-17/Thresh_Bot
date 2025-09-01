import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { AuthCard } from '@/components/ui/AuthCard';
import { FancyInput } from '@/components/ui/FancyInput';
import { GradientButton } from '@/components/ui/GradientButton';
import { stockService } from '@/services/stockService';
import { tradeService } from '@/services/tradeService';
import { TrendingUp, DollarSign, Target, Shield } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function Buy() {
  const { user, updateBalance } = useAuth();
  const [formData, setFormData] = useState({
    symbol: '',
    quantity: 1,
    targetMultiplier: '',
    stopLossPct: ''
  });
  const [loading, setLoading] = useState(false);
  const [stockPrice, setStockPrice] = useState<number | null>(null);

  const fetchStockPrice = async (symbol: string) => {
    if (!symbol.trim()) {
      setStockPrice(null);
      return;
    }
    
    try {
      const stock = await stockService.getStock(symbol.toUpperCase());
      setStockPrice(stock?.price || null);
    } catch (error) {
      setStockPrice(null);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchStockPrice(formData.symbol);
    }, 500);
    
    return () => clearTimeout(timeoutId);
  }, [formData.symbol]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stockPrice) {
      toast({
        title: "Invalid Symbol",
        description: "Please enter a valid stock symbol.",
        variant: "destructive",
      });
      return;
    }

    const totalCost = stockPrice * formData.quantity;
    
    if (!user || user.balance < totalCost) {
      toast({
        title: "Insufficient Funds",
        description: `You need $${totalCost.toFixed(2)} but only have $${user?.balance?.toFixed(2) || 0}.`,
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      await tradeService.buyStock(
        user.id,
        formData.symbol.toUpperCase(),
        formData.quantity,
        stockPrice,
        formData.targetMultiplier ? parseFloat(formData.targetMultiplier) : undefined,
        formData.stopLossPct ? parseFloat(formData.stopLossPct) : undefined
      );

      updateBalance(-totalCost);

      toast({
        title: "Trade Executed",
        description: `Successfully bought ${formData.quantity} shares of ${formData.symbol.toUpperCase()}.`,
      });

      setFormData({ symbol: '', quantity: 1, targetMultiplier: '', stopLossPct: '' });
      setStockPrice(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to execute trade. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const totalCost = stockPrice ? stockPrice * formData.quantity : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <div className="glass rounded-xl p-8 space-y-6">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                Buy Stocks
              </h1>
              <p className="text-muted-foreground">
                Place your buy order
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <FancyInput
                id="symbol"
                label="Stock Symbol"
                icon={TrendingUp}
                value={formData.symbol}
                onChange={(e) => setFormData(prev => ({ ...prev, symbol: e.target.value.toUpperCase() }))}
                placeholder="AAPL, GOOGL, MSFT..."
                required
              />

              {stockPrice && (
                <div className="glass-highlight rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Current Price:</span>
                    <span className="text-xl font-bold">${stockPrice.toFixed(2)}</span>
                  </div>
                </div>
              )}

              <FancyInput
                id="quantity"
                label="Quantity"
                type="number"
                min="1"
                value={formData.quantity}
                onChange={(e) => setFormData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 1 }))}
                required
              />

              <FancyInput
                id="targetMultiplier"
                label="Target Multiplier (Optional)"
                icon={Target}
                type="number"
                step="0.1"
                min="1.1"
                value={formData.targetMultiplier}
                onChange={(e) => setFormData(prev => ({ ...prev, targetMultiplier: e.target.value }))}
                helper="e.g., 1.5 for 50% profit target"
              />

              <FancyInput
                id="stopLossPct"
                label="Stop Loss % (Optional)"
                icon={Shield}
                type="number"
                step="0.1"
                min="0.1"
                max="50"
                value={formData.stopLossPct}
                onChange={(e) => setFormData(prev => ({ ...prev, stopLossPct: e.target.value }))}
                helper="e.g., 10 for 10% stop loss"
              />

              {totalCost > 0 && (
                <div className="glass-highlight rounded-lg p-4 space-y-2">
                  <div className="flex justify-between">
                    <span>Total Cost:</span>
                    <span className="font-bold">${totalCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Available Balance:</span>
                    <span>${user?.balance?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Remaining Balance:</span>
                    <span className={totalCost > (user?.balance || 0) ? "text-danger" : "text-success"}>
                      ${((user?.balance || 0) - totalCost).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              <GradientButton
                type="submit"
                variant="success"
                size="lg"
                className="w-full"
                loading={loading}
                disabled={!stockPrice || totalCost > (user?.balance || 0)}
              >
                <DollarSign className="h-4 w-4 mr-2" />
                Buy Stock
              </GradientButton>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}