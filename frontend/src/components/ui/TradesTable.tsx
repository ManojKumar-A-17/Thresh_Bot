import React, { useState } from 'react';
import { Trade } from '@/services/tradeService';
import { SparklineChart } from '@/components/ui/SparklineChart';
import { GradientButton } from '@/components/ui/GradientButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Clock, CheckCircle } from 'lucide-react';

interface TradesTableProps {
  trades: Trade[];
  currentPrices: Record<string, number>;
  onSellTrade: (tradeId: string, currentPrice: number) => void;
  loading?: boolean;
  className?: string;
}

export const TradesTable: React.FC<TradesTableProps> = ({
  trades,
  currentPrices,
  onSellTrade,
  loading = false,
  className
}) => {
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);

  const calculateUnrealizedPnL = (trade: Trade) => {
    if (trade.status !== 'OPEN') return null;
    
    const currentPrice = currentPrices[trade.symbol];
    if (!currentPrice) return null;
    
    const pnl = (currentPrice - trade.price) * trade.quantity;
    const pnlPercent = ((currentPrice - trade.price) / trade.price) * 100;
    
    return { pnl, pnlPercent };
  };

  const formatDate = (date: Date | undefined) => {
    if (!date) return '—';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const StatusBadge: React.FC<{ status: Trade['status'] }> = ({ status }) => {
    const variants = {
      OPEN: { variant: 'default' as const, icon: Clock, className: 'bg-primary/10 text-primary animate-glow-pulse' },
      CLOSED: { variant: 'secondary' as const, icon: CheckCircle, className: 'bg-muted text-muted-foreground' },
      PENDING: { variant: 'outline' as const, icon: Clock, className: 'bg-accent/10 text-accent' },
    };

    const { icon: Icon, className: statusClassName } = variants[status];

    return (
      <Badge className={cn("flex items-center space-x-1", statusClassName)}>
        <Icon className="h-3 w-3" />
        <span>{status}</span>
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className={cn("glass rounded-xl overflow-hidden", className)}>
        <div className="p-6">
          <div className="h-6 bg-muted rounded w-1/3 mb-4 shimmer"></div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center space-x-4 py-4 border-b border-border last:border-0">
              <div className="h-4 bg-muted rounded w-16 shimmer"></div>
              <div className="h-4 bg-muted rounded w-20 shimmer"></div>
              <div className="h-4 bg-muted rounded w-24 shimmer"></div>
              <div className="h-4 bg-muted rounded w-20 shimmer"></div>
              <div className="h-8 bg-muted rounded w-16 shimmer"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (trades.length === 0) {
    return (
      <div className={cn("glass rounded-xl p-12 text-center", className)}>
        <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-2">No trades yet</h3>
        <p className="text-muted-foreground">
          Start trading to see your positions here
        </p>
      </div>
    );
  }

  return (
    <div className={cn("glass rounded-xl overflow-hidden", className)}>
      <div className="p-6 border-b border-border">
        <h2 className="text-xl font-semibold text-foreground">Trading Positions</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Click on any open position to view details and manage
        </p>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead>Symbol</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Buy Price</TableHead>
              <TableHead>Buy Date</TableHead>
              <TableHead>Current Price</TableHead>
              <TableHead>P&L</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Sold Date</TableHead>
              <TableHead>Chart</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {trades.map((trade) => {
              const unrealizedPnL = calculateUnrealizedPnL(trade);
              const currentPrice = currentPrices[trade.symbol];
              const isProfit = trade.status === 'CLOSED' 
                ? (trade.pnl || 0) >= 0 
                : unrealizedPnL ? unrealizedPnL.pnl >= 0 : false;

              return (
                <TableRow 
                  key={trade.id}
                  className={cn(
                    "border-border hover:bg-card/50 transition-colors cursor-pointer",
                    trade.status === 'OPEN' && "hover:shadow-glow"
                  )}
                  onClick={() => trade.status === 'OPEN' && setSelectedTrade(trade)}
                >
                  <TableCell className="font-mono font-medium">
                    {trade.symbol}
                  </TableCell>
                  
                  <TableCell>
                    <Badge variant={trade.type === 'BUY' ? 'default' : 'destructive'}>
                      {trade.type}
                    </Badge>
                  </TableCell>
                  
                  <TableCell className="font-mono">
                    {trade.quantity.toLocaleString()}
                  </TableCell>
                  
                  <TableCell className="font-mono">
                    ${trade.price.toFixed(2)}
                  </TableCell>
                  
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(trade.timestamp)}
                  </TableCell>
                  
                  <TableCell className="font-mono">
                    {trade.status === 'CLOSED' 
                      ? `$${trade.closePrice?.toFixed(2) || '—'}`
                      : currentPrice 
                        ? `$${currentPrice.toFixed(2)}`
                        : '—'
                    }
                  </TableCell>
                  
                  <TableCell>
                    {trade.status === 'CLOSED' ? (
                      <div className={cn(
                        "font-mono font-medium",
                        (trade.pnl || 0) >= 0 ? "text-success" : "text-danger"
                      )}>
                        <div>{trade.pnl !== undefined ? `${trade.pnl >= 0 ? '+' : ''}$${trade.pnl.toFixed(2)}` : '—'}</div>
                        <div className="text-xs">
                          {trade.pnlPercent !== undefined ? `${trade.pnlPercent >= 0 ? '+' : ''}${trade.pnlPercent.toFixed(2)}%` : '—'}
                        </div>
                      </div>
                    ) : unrealizedPnL ? (
                      <div className={cn(
                        "font-mono font-medium",
                        unrealizedPnL.pnl >= 0 ? "text-success" : "text-danger"
                      )}>
                        <div>{unrealizedPnL.pnl >= 0 ? '+' : ''}${unrealizedPnL.pnl.toFixed(2)}</div>
                        <div className="text-xs">
                          {unrealizedPnL.pnlPercent >= 0 ? '+' : ''}{unrealizedPnL.pnlPercent.toFixed(2)}%
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  
                  <TableCell>
                    <StatusBadge status={trade.status} />
                  </TableCell>
                  
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(trade.closeTimestamp)}
                  </TableCell>
                  
                  <TableCell>
                    <SparklineChart
                      data={[trade.price, trade.price * 1.02, trade.price * 0.98, currentPrice || trade.price]}
                      color={isProfit ? 'success' : 'danger'}
                      className="w-16 h-8"
                    />
                  </TableCell>
                  
                  <TableCell>
                    {trade.status === 'OPEN' ? (
                      currentPrice ? (
                        <GradientButton
                          variant="danger"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSellTrade(trade.id, currentPrice);
                          }}
                        >
                          Sell
                        </GradientButton>
                      ) : (
                        // Allow manual sell even if currentPrice has not loaded yet by disabling until price arrives
                        <Badge variant="outline" className="bg-warning/10 text-warning">Waiting Price</Badge>
                      )
                    ) : trade.status === 'CLOSED' ? (
                      <Badge variant="secondary" className="bg-success/10 text-success">Sold</Badge>
                    ) : (
                      <Badge variant="outline" className="bg-warning/10 text-warning">In Process</Badge>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Trade Detail Modal would go here if selectedTrade is not null */}
      {selectedTrade && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass rounded-xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Trade Details</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedTrade(null)}
              >
                ×
              </Button>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Symbol:</span>
                <span className="font-mono font-medium">{selectedTrade.symbol}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Quantity:</span>
                <span className="font-mono">{selectedTrade.quantity.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Buy Price:</span>
                <span className="font-mono">${selectedTrade.price.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Investment:</span>
                <span className="font-mono">${(selectedTrade.price * selectedTrade.quantity).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Buy Date:</span>
                <span className="font-mono text-sm">{formatDate(selectedTrade.timestamp)}</span>
              </div>
              {selectedTrade.closeTimestamp && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Sold Date:</span>
                  <span className="font-mono text-sm">{formatDate(selectedTrade.closeTimestamp)}</span>
                </div>
              )}
              
              {selectedTrade.targetMultiplier && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Target:</span>
                  <span className="font-mono text-success">
                    ${(selectedTrade.price * selectedTrade.targetMultiplier).toFixed(2)}
                  </span>
                </div>
              )}
              
              {selectedTrade.stopLossPct && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Stop Loss:</span>
                  <span className="font-mono text-danger">
                    ${(selectedTrade.price * (1 - selectedTrade.stopLossPct / 100)).toFixed(2)}
                  </span>
                </div>
              )}
            </div>

            {currentPrices[selectedTrade.symbol] && (
              <GradientButton
                variant="danger"
                className="w-full"
                onClick={() => {
                  onSellTrade(selectedTrade.id, currentPrices[selectedTrade.symbol]);
                  setSelectedTrade(null);
                }}
              >
                Sell Position
              </GradientButton>
            )}
          </div>
        </div>
      )}
    </div>
  );
};