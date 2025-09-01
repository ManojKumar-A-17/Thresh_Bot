
import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { toast } from '@/hooks/use-toast';

export default function AutomationSettings() {
  const { user } = useAuth();
  const [symbol, setSymbol] = useState('AAPL');
  const [buyThreshold, setBuyThreshold] = useState('');
  const [amount, setAmount] = useState('');
  const [interval, setInterval] = useState('5');
  const [enabled, setEnabled] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: 'Automation Settings Saved',
      description: `Auto-buy for ${symbol} below $${buyThreshold} every ${interval} min, amount $${amount}`,
    });
    setEnabled(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="glass rounded-2xl p-10 w-full max-w-md shadow-xl animate-fade-in border border-border">
          <h1 className="text-3xl font-bold mb-2 text-center bg-gradient-primary bg-clip-text text-transparent">Automation Settings</h1>
          <p className="text-muted-foreground text-center mb-8">Set up your auto-buy rules</p>
          <form onSubmit={handleSubmit} className="space-y-6">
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
            <button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg mt-4 transition"
            >
              Save Automation
            </button>
          </form>
          {enabled && (
            <div className="mt-6 p-4 bg-green-100 rounded text-green-800 text-center">
              Automation is <b>enabled</b> for {symbol} (buy below ${buyThreshold} every {interval} min, amount ${amount})
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
