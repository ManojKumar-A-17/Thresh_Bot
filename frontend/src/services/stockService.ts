export interface Stock {
  symbol: string;
  name: string;
  price: number;
  open: number;
  high: number;
  low: number;
  previousClose: number;
  change: number;
  changePercent: number;
  volume: number;
  priceHistory: number[];
}

const mockStocks: Stock[] = [
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    price: 175.84,
    open: 176.20,
    high: 177.50,
    low: 174.80,
    previousClose: 176.54,
    change: -0.70,
    changePercent: -0.40,
    volume: 45678900,
    priceHistory: [176.54, 175.20, 176.80, 174.90, 175.84]
  },
  {
    symbol: 'GOOGL',
    name: 'Alphabet Inc.',
    price: 2847.35,
    open: 2840.00,
    high: 2860.20,
    low: 2835.10,
    previousClose: 2832.45,
    change: 14.90,
    changePercent: 0.53,
    volume: 1234567,
    priceHistory: [2832.45, 2845.20, 2838.70, 2850.30, 2847.35]
  },
  {
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    price: 421.78,
    open: 420.50,
    high: 424.20,
    low: 419.80,
    previousClose: 418.90,
    change: 2.88,
    changePercent: 0.69,
    volume: 23456789,
    priceHistory: [418.90, 420.15, 419.40, 422.60, 421.78]
  },
  {
    symbol: 'TSLA',
    name: 'Tesla, Inc.',
    price: 251.44,
    open: 248.20,
    high: 254.80,
    low: 247.10,
    previousClose: 249.83,
    change: 1.61,
    changePercent: 0.64,
    volume: 87654321,
    priceHistory: [249.83, 252.10, 248.90, 253.40, 251.44]
  },
  {
    symbol: 'AMZN',
    name: 'Amazon.com Inc.',
    price: 3342.88,
    open: 3335.40,
    high: 3355.20,
    low: 3328.90,
    previousClose: 3350.65,
    change: -7.77,
    changePercent: -0.23,
    volume: 3456789,
    priceHistory: [3350.65, 3345.20, 3358.10, 3340.50, 3342.88]
  },
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    price: 875.28,
    open: 870.00,
    high: 882.40,
    low: 868.50,
    previousClose: 863.22,
    change: 12.06,
    changePercent: 1.40,
    volume: 45678901,
    priceHistory: [863.22, 871.40, 869.80, 878.90, 875.28]
  },
  {
    symbol: 'META',
    name: 'Meta Platforms Inc.',
    price: 498.37,
    open: 495.80,
    high: 502.10,
    low: 494.20,
    previousClose: 491.04,
    change: 7.33,
    changePercent: 1.49,
    volume: 19876543,
    priceHistory: [491.04, 496.70, 493.80, 500.20, 498.37]
  },
  {
    symbol: 'NFLX',
    name: 'Netflix Inc.',
    price: 601.19,
    open: 598.50,
    high: 605.80,
    low: 596.40,
    previousClose: 603.78,
    change: -2.59,
    changePercent: -0.43,
    volume: 4567890,
    priceHistory: [603.78, 599.20, 604.50, 597.80, 601.19]
  }
];

// Price volatility simulation
function generatePriceChange(basePrice: number): number {
  const volatility = 0.02; // 2% max change
  const change = (Math.random() - 0.5) * 2 * volatility * basePrice;
  return parseFloat(change.toFixed(2));
}

export const stockService = {
  async getStocks(search?: string): Promise<Stock[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    let stocks = [...mockStocks];
    
    // Update prices with random changes
    stocks = stocks.map(stock => {
      const priceChange = generatePriceChange(stock.price);
      const newPrice = Math.max(0.01, stock.price + priceChange);
      const change = newPrice - stock.previousClose;
      const changePercent = (change / stock.previousClose) * 100;
      
      return {
        ...stock,
        price: parseFloat(newPrice.toFixed(2)),
        change: parseFloat(change.toFixed(2)),
        changePercent: parseFloat(changePercent.toFixed(2)),
        priceHistory: [...stock.priceHistory.slice(1), newPrice],
        high: Math.max(stock.high, newPrice),
        low: Math.min(stock.low, newPrice)
      };
    });
    
    // Filter by search term if provided
    if (search && search.trim()) {
      const searchLower = search.toLowerCase();
      stocks = stocks.filter(stock => 
        stock.symbol.toLowerCase().includes(searchLower) ||
        stock.name.toLowerCase().includes(searchLower)
      );
    }
    
    return stocks;
  },

  async getStock(symbol: string): Promise<Stock | null> {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const stocks = await this.getStocks();
    return stocks.find(stock => stock.symbol === symbol) || null;
  }
};