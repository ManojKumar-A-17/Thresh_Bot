import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

interface PLSummaryProps {
  totalInvested: number;
  realizedPnL: number;
  unrealizedPnL: number;
  totalPnL: number;
  totalPnLPercent: number;
  className?: string;
}

const AnimatedNumber: React.FC<{ value: number; prefix?: string; suffix?: string; className?: string }> = ({ 
  value, 
  prefix = '', 
  suffix = '', 
  className 
}) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const startValue = displayValue;
    const endValue = value;
    const duration = 1000;
    const startTime = Date.now();

    const updateValue = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);
      const currentValue = startValue + (endValue - startValue) * easeOutCubic;
      
      setDisplayValue(currentValue);
      
      if (progress < 1) {
        requestAnimationFrame(updateValue);
      }
    };

    requestAnimationFrame(updateValue);
  }, [value]);

  return (
    <span className={cn("counter tabular-nums", className)}>
      {prefix}{displayValue.toFixed(2)}{suffix}
    </span>
  );
};

export const PLSummary: React.FC<PLSummaryProps> = ({
  totalInvested,
  realizedPnL,
  unrealizedPnL,
  totalPnL,
  totalPnLPercent,
  className
}) => {
  const isPositive = totalPnL >= 0;
  
  return (
    <div className={cn("glass rounded-xl p-6 space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">Portfolio Summary</h2>
        <div className={cn(
          "flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium",
          isPositive ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
        )}>
          {isPositive ? (
            <TrendingUp className="h-4 w-4" />
          ) : (
            <TrendingDown className="h-4 w-4" />
          )}
          <AnimatedNumber value={totalPnLPercent} suffix="%" />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-highlight rounded-lg p-4 space-y-2">
          <div className="flex items-center space-x-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Total Invested</span>
          </div>
          <div className="text-2xl font-bold text-foreground">
            <AnimatedNumber value={totalInvested} prefix="$" />
          </div>
        </div>
        
        <div className="glass-highlight rounded-lg p-4 space-y-2">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-4 w-4 text-success" />
            <span className="text-sm text-muted-foreground">Realized P&L</span>
          </div>
          <div className={cn(
            "text-2xl font-bold",
            realizedPnL >= 0 ? "text-success" : "text-danger"
          )}>
            <AnimatedNumber 
              value={realizedPnL} 
              prefix={realizedPnL >= 0 ? "+$" : "-$"} 
            />
          </div>
        </div>
        
        <div className="glass-highlight rounded-lg p-4 space-y-2">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-4 w-4 text-accent" />
            <span className="text-sm text-muted-foreground">Unrealized P&L</span>
          </div>
          <div className={cn(
            "text-2xl font-bold",
            unrealizedPnL >= 0 ? "text-success" : "text-danger"
          )}>
            <AnimatedNumber 
              value={Math.abs(unrealizedPnL)} 
              prefix={unrealizedPnL >= 0 ? "+$" : "-$"} 
            />
          </div>
        </div>
      </div>
      
      <div className="border-t border-border pt-4">
        <div className="flex items-center justify-between">
          <span className="text-lg font-medium text-foreground">Total P&L</span>
          <div className={cn(
            "text-3xl font-bold",
            isPositive ? "text-success" : "text-danger"
          )}>
            <AnimatedNumber 
              value={Math.abs(totalPnL)} 
              prefix={totalPnL >= 0 ? "+$" : "-$"} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};