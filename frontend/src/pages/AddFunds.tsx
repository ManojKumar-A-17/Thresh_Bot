import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { FancyInput } from '@/components/ui/FancyInput';
import { GradientButton } from '@/components/ui/GradientButton';
import { DollarSign } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function AddFunds() {
  const { user, updateBalance } = useAuth();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const depositAmount = parseFloat(amount);
    
    if (!depositAmount || depositAmount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount greater than $0.",
        variant: "destructive",
      });
      return;
    }

    if (depositAmount > 100000) {
      toast({
        title: "Amount Too Large",
        description: "Maximum deposit is $100,000 per transaction.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      updateBalance(depositAmount);
      
      toast({
        title: "Funds Added",
        description: `Successfully added $${depositAmount.toFixed(2)} to your account.`,
      });
      
      setAmount('');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add funds. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <div className="glass rounded-xl p-8 space-y-6">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                Add Funds
              </h1>
              <p className="text-muted-foreground">
                Deposit money to your trading account
              </p>
            </div>

            <div className="glass-highlight rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Current Balance:</span>
                <span className="text-2xl font-bold text-accent">
                  ${user?.balance?.toFixed(2) || '0.00'}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <FancyInput
                id="amount"
                label="Deposit Amount"
                type="number"
                step="0.01"
                min="1"
                max="100000"
                icon={DollarSign}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1000.00"
                helper="Minimum: $1.00 • Maximum: $100,000.00"
                required
              />

              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Quick amounts:</p>
                <div className="grid grid-cols-3 gap-2">
                  {[100, 500, 1000, 2500, 5000, 10000].map((quickAmount) => (
                    <button
                      key={quickAmount}
                      type="button"
                      onClick={() => setAmount(quickAmount.toString())}
                      className="glass-highlight rounded-lg p-2 text-sm hover:shadow-glow transition-all duration-200"
                    >
                      ${quickAmount.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              {amount && parseFloat(amount) > 0 && (
                <div className="glass-highlight rounded-lg p-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Deposit Amount:</span>
                      <span className="font-bold">${parseFloat(amount).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>New Balance:</span>
                      <span className="font-bold text-success">
                        ${((user?.balance || 0) + parseFloat(amount)).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <GradientButton
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                loading={loading}
                disabled={!amount || parseFloat(amount) <= 0}
              >
                Add Funds
              </GradientButton>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}