
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { toast } from '@/hooks/use-toast';
import { 
  getAutomationRules, 
  createAutomationRule, 
  updateAutomationRule,
  deleteAutomationRule,
  AutomationRule,
  triggerAutomationProcessing
} from '@/services/automationService';

export default function AutomationSettings() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('buy'); // 'buy' or 'sell'
  const [loading, setLoading] = useState(false);
  const [rules, setRules] = useState<AutomationRule[]>([]);
  
  // Auto-buy state
  const [symbol, setSymbol] = useState('AAPL');
  const [buyThreshold, setBuyThreshold] = useState('');
  const [amount, setAmount] = useState('');
  const [interval, setInterval] = useState('5');
  const [buyEnabled, setBuyEnabled] = useState(false);
  const [currentBuyRuleId, setCurrentBuyRuleId] = useState<string | null>(null);
  
  // Auto-sell state
  const [sellSymbol, setSellSymbol] = useState('AAPL');
  const [sellThreshold, setSellThreshold] = useState('');
  const [sellPercentage, setSellPercentage] = useState('100'); // Default to selling 100%
  const [sellInterval, setSellInterval] = useState('5');
  const [sellEnabled, setSellEnabled] = useState(false);
  const [currentSellRuleId, setCurrentSellRuleId] = useState<string | null>(null);

  // Fetch user's automation rules
  useEffect(() => {
    const fetchRules = async () => {
      try {
        setLoading(true);
        const userRules = await getAutomationRules();
        setRules(userRules);
        
        // Populate form with existing rules
        const buyRule = userRules.find(r => r.type === 'buy');
        if (buyRule) {
          setSymbol(buyRule.symbol);
          setBuyThreshold(buyRule.threshold.toString());
          setAmount(buyRule.amount.toString());
          setInterval(buyRule.interval.toString());
          setBuyEnabled(buyRule.enabled);
          setCurrentBuyRuleId(buyRule._id || null);
        }
        
        const sellRule = userRules.find(r => r.type === 'sell');
        if (sellRule) {
          setSellSymbol(sellRule.symbol);
          setSellThreshold(sellRule.threshold.toString());
          setSellPercentage(sellRule.amount.toString());
          setSellInterval(sellRule.interval.toString());
          setSellEnabled(sellRule.enabled);
          setCurrentSellRuleId(sellRule._id || null);
        }
      } catch (error) {
        console.error('Failed to fetch automation rules:', error);
        
        let errorMessage = 'Failed to load automation settings';
        
        if (error instanceof Error) {
          if (error.message.includes('Authentication token not found') || error.message.includes('Not authorized')) {
            errorMessage = 'Authentication error. Please log in to access automation settings.';
            // Redirect to login after a short delay
            setTimeout(() => {
              window.location.href = '/login';
            }, 2000);
          } else {
            errorMessage = error.message || errorMessage;
          }
        }
        
        toast({
          title: 'Error',
          description: errorMessage,
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchRules();
  }, []);

  const handleBuySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      const ruleData = {
        symbol,
        type: 'buy' as const,
        threshold: parseFloat(buyThreshold),
        amount: parseFloat(amount),
        interval: parseFloat(interval),
        enabled: true,
      };
      
      if (currentBuyRuleId) {
        // Update existing rule
        await updateAutomationRule(currentBuyRuleId, ruleData);
        toast({
          title: 'Auto-Buy Settings Updated',
          description: `Auto-buy for ${symbol} below $${buyThreshold} every ${interval} min, amount $${amount}`,
        });
      } else {
        // Create new rule
        const newRule = await createAutomationRule(ruleData);
        setCurrentBuyRuleId(newRule._id);
        toast({
          title: 'Auto-Buy Settings Saved',
          description: `Auto-buy for ${symbol} below $${buyThreshold} every ${interval} min, amount $${amount}`,
        });
      }
      
      setBuyEnabled(true);
    } catch (error) {
      console.error('Failed to save auto-buy settings:', error);
      
      let errorMessage = 'Failed to save auto-buy settings';
      
      if (error instanceof Error) {
        if (error.message.includes('Authentication token not found') || error.message.includes('Not authorized')) {
          errorMessage = 'Authentication error. Please log in again.';
          // Redirect to login after a short delay
          setTimeout(() => {
            window.location.href = '/login';
          }, 2000);
        } else {
          errorMessage = error.message || errorMessage;
        }
      }
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };
  
  const handleSellSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      const ruleData = {
        symbol: sellSymbol,
        type: 'sell' as const,
        threshold: parseFloat(sellThreshold),
        amount: parseFloat(sellPercentage), // Store as percentage (1-100)
        interval: parseFloat(sellInterval),
        enabled: true,
      };
      
      if (currentSellRuleId) {
        // Update existing rule
        await updateAutomationRule(currentSellRuleId, ruleData);
        toast({
          title: 'Auto-Sell Settings Updated',
          description: `Auto-sell for ${sellSymbol} above $${sellThreshold} every ${sellInterval} min, ${sellPercentage}% of holdings`,
        });
      } else {
        // Create new rule
        const newRule = await createAutomationRule(ruleData);
        setCurrentSellRuleId(newRule._id);
        toast({
          title: 'Auto-Sell Settings Saved',
          description: `Auto-sell for ${sellSymbol} above $${sellThreshold} every ${sellInterval} min, ${sellPercentage}% of holdings`,
        });
      }
      
      setSellEnabled(true);
    } catch (error) {
      console.error('Failed to save auto-sell settings:', error);
      
      let errorMessage = 'Failed to save auto-sell settings';
      
      if (error instanceof Error) {
        if (error.message.includes('Authentication token not found') || error.message.includes('Not authorized')) {
          errorMessage = 'Authentication error. Please log in again.';
          // Redirect to login after a short delay
          setTimeout(() => {
            window.location.href = '/login';
          }, 2000);
        } else {
          errorMessage = error.message || errorMessage;
        }
      }
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };
  
  const handleDisableBuy = async () => {
    if (!currentBuyRuleId) return;
    
    try {
      setLoading(true);
      await updateAutomationRule(currentBuyRuleId, { enabled: false });
      setBuyEnabled(false);
      toast({
        title: 'Auto-Buy Disabled',
        description: `Auto-buy for ${symbol} has been disabled`,
      });
    } catch (error) {
      console.error('Failed to disable auto-buy:', error);
      toast({
        title: 'Error',
        description: 'Failed to disable auto-buy',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };
  
  const handleDisableSell = async () => {
    if (!currentSellRuleId) return;
    
    try {
      setLoading(true);
      await updateAutomationRule(currentSellRuleId, { enabled: false });
      setSellEnabled(false);
      toast({
        title: 'Auto-Sell Disabled',
        description: `Auto-sell for ${sellSymbol} has been disabled`,
      });
    } catch (error) {
      console.error('Failed to disable auto-sell:', error);
      toast({
        title: 'Error',
        description: 'Failed to disable auto-sell',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerProcessing = async () => {
    try {
      setLoading(true);
      const res = await triggerAutomationProcessing();
      toast({
        title: 'Automation Triggered',
        description: 'Processing of automation rules has been started.',
      });
      // Optional: refetch rules to update lastChecked/lastTriggered timestamps
      const userRules = await getAutomationRules();
      setRules(userRules);
    } catch (error) {
      console.error('Failed to trigger automation processing:', error);
      let message = 'Failed to trigger processing';
      if (error instanceof Error) message = error.message || message;
      toast({ title: 'Error', description: message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="glass rounded-2xl p-10 w-full max-w-md shadow-xl animate-fade-in border border-border">
          <h1 className="text-3xl font-bold mb-2 text-center bg-gradient-primary bg-clip-text text-transparent">Automation Settings</h1>
          
          {/* Tab Navigation */}
          <div className="flex justify-center mb-6 border-b border-border">
            <button 
              onClick={() => setActiveTab('buy')}
              className={`px-6 py-2 ${activeTab === 'buy' ? 'border-b-2 border-primary font-medium' : 'text-muted-foreground'}`}
            >
              Auto-Buy
            </button>
            <button 
              onClick={() => setActiveTab('sell')}
              className={`px-6 py-2 ${activeTab === 'sell' ? 'border-b-2 border-primary font-medium' : 'text-muted-foreground'}`}
            >
              Auto-Sell
            </button>
          </div>
          
          {/* Auto-Buy Form */}
          {activeTab === 'buy' && (
            <>
              <p className="text-muted-foreground text-center mb-6">Set up your auto-buy rules</p>
              {/* Manual trigger */}
              <div className="flex justify-center mb-4">
                <button
                  type="button"
                  onClick={handleTriggerProcessing}
                  className="bg-primary hover:bg-primary/90 text-white font-semibold py-2 px-4 rounded-lg transition disabled:opacity-60"
                  disabled={loading}
                  title="Process rules now"
                >
                  {loading ? 'Processing…' : 'Process rules now'}
                </button>
              </div>
              <form onSubmit={handleBuySubmit} className="space-y-6">
                <div>
                  <label className="block mb-1 font-medium">Stock Symbol</label>
                  <input
                    className="w-full rounded-lg bg-[#18181c] border border-[#23232b] px-4 py-3 text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                    value={symbol}
                    onChange={e => setSymbol(e.target.value.toUpperCase())}
                    required
                    placeholder="AAPL, GOOGL, MSFT..."
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Buy Below Price ($)</label>
                  <input
                    className="w-full rounded-lg bg-[#18181c] border border-[#23232b] px-4 py-3 text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                    type="number"
                    value={buyThreshold}
                    onChange={e => setBuyThreshold(e.target.value)}
                    required
                    placeholder="e.g., 150 for $150"
                    autoComplete="off"
                  />
                  <span className="text-xs text-muted-foreground">Auto-buy if price drops below this value</span>
                </div>
                <div>
                  <label className="block mb-1 font-medium">Amount to Invest ($)</label>
                  <input
                    className="w-full rounded-lg bg-[#18181c] border border-[#23232b] px-4 py-3 text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    required
                    placeholder="e.g., 100 for $100 per buy"
                    autoComplete="off"
                  />
                  <span className="text-xs text-muted-foreground">How much to invest each time</span>
                </div>
                <div>
                  <label className="block mb-1 font-medium">Check Interval (minutes)</label>
                  <input
                    className="w-full rounded-lg bg-[#18181c] border border-[#23232b] px-4 py-3 text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                    type="number"
                    value={interval}
                    onChange={e => setInterval(e.target.value)}
                    required
                    min={1}
                    placeholder="e.g., 5 for every 5 minutes"
                    autoComplete="off"
                  />
                  <span className="text-xs text-muted-foreground">How often to check and auto-buy</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg mt-4 transition"
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : (currentBuyRuleId ? 'Update Auto-Buy Rule' : 'Save Auto-Buy Rule')}
                  </button>
                  
                  {currentBuyRuleId && buyEnabled && (
                    <button
                      type="button"
                      onClick={handleDisableBuy}
                      className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-4 rounded-lg mt-4 transition"
                      disabled={loading}
                    >
                      Disable
                    </button>
                  )}
                </div>
              </form>
              {buyEnabled && (
                <div className="mt-6 p-4 bg-green-100 rounded text-green-800 text-center">
                  Auto-Buy is <b>enabled</b> for {symbol} (buy below ${buyThreshold} every {interval} min, amount ${amount})
                </div>
              )}
            </>
          )}
          
          {/* Auto-Sell Form */}
          {activeTab === 'sell' && (
            <>
              <p className="text-muted-foreground text-center mb-6">Set up your auto-sell rules</p>
              <form onSubmit={handleSellSubmit} className="space-y-6">
                <div>
                  <label className="block mb-1 font-medium">Stock Symbol</label>
                  <input
                    className="w-full rounded-lg bg-[#18181c] border border-[#23232b] px-4 py-3 text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                    value={sellSymbol}
                    onChange={e => setSellSymbol(e.target.value.toUpperCase())}
                    required
                    placeholder="AAPL, GOOGL, MSFT..."
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Sell Above Price ($)</label>
                  <input
                    className="w-full rounded-lg bg-[#18181c] border border-[#23232b] px-4 py-3 text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                    type="number"
                    value={sellThreshold}
                    onChange={e => setSellThreshold(e.target.value)}
                    required
                    placeholder="e.g., 200 for $200"
                    autoComplete="off"
                  />
                  <span className="text-xs text-muted-foreground">Auto-sell if price rises above this value</span>
                </div>
                <div>
                  <label className="block mb-1 font-medium">Percentage to Sell (%)</label>
                  <input
                    className="w-full rounded-lg bg-[#18181c] border border-[#23232b] px-4 py-3 text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                    type="number"
                    value={sellPercentage}
                    onChange={e => setSellPercentage(e.target.value)}
                    required
                    min={1}
                    max={100}
                    placeholder="e.g., 100 for 100% of holdings"
                    autoComplete="off"
                  />
                  <span className="text-xs text-muted-foreground">How much of your holdings to sell each time</span>
                </div>
                <div>
                  <label className="block mb-1 font-medium">Check Interval (minutes)</label>
                  <input
                    className="w-full rounded-lg bg-[#18181c] border border-[#23232b] px-4 py-3 text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                    type="number"
                    value={sellInterval}
                    onChange={e => setSellInterval(e.target.value)}
                    required
                    min={1}
                    placeholder="e.g., 5 for every 5 minutes"
                    autoComplete="off"
                  />
                  <span className="text-xs text-muted-foreground">How often to check and auto-sell</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 rounded-lg mt-4 transition"
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : (currentSellRuleId ? 'Update Auto-Sell Rule' : 'Save Auto-Sell Rule')}
                  </button>
                  
                  {currentSellRuleId && sellEnabled && (
                    <button
                      type="button"
                      onClick={handleDisableSell}
                      className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-4 rounded-lg mt-4 transition"
                      disabled={loading}
                    >
                      Disable
                    </button>
                  )}
                </div>
              </form>
              {sellEnabled && (
                <div className="mt-6 p-4 bg-amber-100 rounded text-amber-800 text-center">
                  Auto-Sell is <b>enabled</b> for {sellSymbol} (sell above ${sellThreshold} every {sellInterval} min, {sellPercentage}% of holdings)
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
