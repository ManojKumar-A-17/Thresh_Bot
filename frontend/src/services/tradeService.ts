export interface Trade {
  id: string;
  userId: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  targetMultiplier?: number;
  stopLossPct?: number;
  status: 'OPEN' | 'CLOSED' | 'PENDING';
  timestamp: Date;
  closeTimestamp?: Date;
  closePrice?: number;
  pnl?: number;
  pnlPercent?: number;
}

export interface PortfolioSummary {
  totalInvested: number;
  realizedPnL: number;
  unrealizedPnL: number;
  totalPnL: number;
  totalPnLPercent: number;
  openTrades: number;
  closedTrades: number;
}

const TRADES_STORAGE_KEY = 'ai-stock-agent-trades';

export const tradeService = {
  async buyStock(
    userId: string,
    symbol: string,
    quantity: number,
    price: number,
    targetMultiplier?: number,
    stopLossPct?: number
  ): Promise<Trade> {
  const response = await fetch('http://localhost:3000/api/trades/buy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        symbol,
        quantity,
        thresholdAmount: price * quantity,
        targetMultiplier,
        stopLossPct
      })
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.message || 'Failed to execute buy order');
    }
    const trade = await response.json();
    return {
      id: trade._id || trade.id,
      userId: trade.userId,
      symbol: trade.symbol,
      type: 'BUY',
      quantity: trade.quantity,
      price: trade.buyPrice,
      targetMultiplier: trade.targetMultiplier,
      stopLossPct: trade.stopLossPct,
      status: trade.status,
      timestamp: new Date(trade.createdAt || Date.now()),
      closeTimestamp: trade.closedAt ? new Date(trade.closedAt) : undefined,
      closePrice: undefined,
      pnl: undefined,
      pnlPercent: undefined
    };
  },

  async sellStock(tradeId: string, currentPrice: number): Promise<Trade> {
  const response = await fetch(`http://localhost:3000/api/trades/${tradeId}/sell`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.message || 'Failed to execute sell order');
    }
    const trade = await response.json();
    return {
      id: trade._id || trade.id,
      userId: trade.userId,
      symbol: trade.symbol,
      type: 'BUY',
      quantity: trade.quantity,
      price: trade.buyPrice,
      targetMultiplier: trade.targetMultiplier,
      stopLossPct: trade.stopLossPct,
      status: trade.status,
      timestamp: new Date(trade.createdAt || Date.now()),
      closeTimestamp: trade.closedAt ? new Date(trade.closedAt) : undefined,
      closePrice: trade.closedAt ? trade.buyPrice : undefined,
      pnl: undefined,
      pnlPercent: undefined
    };
  },

  async getUserTrades(userId: string): Promise<Trade[]> {
  const response = await fetch(`http://localhost:3000/api/trades?userId=${userId}`);
    if (!response.ok) {
      throw new Error('Failed to fetch trades');
    }
    const trades = await response.json();
    return trades.map((trade: any) => ({
      id: trade._id || trade.id,
      userId: trade.userId,
      symbol: trade.symbol,
      type: 'BUY',
      quantity: trade.quantity,
      price: trade.buyPrice,
      targetMultiplier: trade.targetMultiplier,
      stopLossPct: trade.stopLossPct,
      status: trade.status,
      timestamp: new Date(trade.createdAt || Date.now()),
      closeTimestamp: trade.closedAt ? new Date(trade.closedAt) : undefined,
      closePrice: trade.closedAt ? trade.buyPrice : undefined,
      pnl: undefined,
      pnlPercent: undefined
    })).sort((a: Trade, b: Trade) => b.timestamp.getTime() - a.timestamp.getTime());
  },

  async getPortfolioSummary(userId: string, currentPrices: Record<string, number>): Promise<PortfolioSummary> {
    const trades = await this.getUserTrades(userId);
    
    let totalInvested = 0;
    let realizedPnL = 0;
    let unrealizedPnL = 0;
    let openTrades = 0;
    let closedTrades = 0;
    
    trades.forEach(trade => {
      const invested = trade.price * trade.quantity;
      totalInvested += invested;
      
      if (trade.status === 'CLOSED') {
        closedTrades++;
        if (trade.pnl !== undefined) {
          realizedPnL += trade.pnl;
        }
      } else if (trade.status === 'OPEN') {
        openTrades++;
        const currentPrice = currentPrices[trade.symbol];
        if (currentPrice) {
          const pnl = (currentPrice - trade.price) * trade.quantity;
          unrealizedPnL += pnl;
        }
      }
    });
    
    const totalPnL = realizedPnL + unrealizedPnL;
    const totalPnLPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;
    
    return {
      totalInvested: parseFloat(totalInvested.toFixed(2)),
      realizedPnL: parseFloat(realizedPnL.toFixed(2)),
      unrealizedPnL: parseFloat(unrealizedPnL.toFixed(2)),
      totalPnL: parseFloat(totalPnL.toFixed(2)),
      totalPnLPercent: parseFloat(totalPnLPercent.toFixed(2)),
      openTrades,
      closedTrades
    };
  },

  // getTrades is no longer needed since we use backend
};