import { logger } from '../utils/logger.js';
import { fetchPrice } from './marketService.js';

// Determine paper mode. Default to true for safety unless explicitly set to 'false'.
let paperMode = true;
if (process.env.PAPER_MODE !== undefined) {
  paperMode = String(process.env.PAPER_MODE).toLowerCase() === 'true';
}

// If user requested live mode but no broker creds are configured, warn and fall back to paper mode.
if (!paperMode) {
  if (!process.env.BROKER_API_KEY || !process.env.BROKER_API_SECRET) {
    logger.warn('PAPER_MODE=false but broker credentials missing; falling back to paper mode for safety');
    paperMode = true;
  }
}

export async function placeOrder({ side, symbol, quantity }) {
  if (!side || !symbol || !Number.isFinite(quantity)) {
    throw new Error('Invalid order params');
  }
  const currentPrice = await fetchPrice(symbol);

  if (paperMode) {
    logger.info('Paper trade executed', { side, symbol, quantity, price: currentPrice });
    return {
      status: 'filled',
      avgPrice: currentPrice,
      filledQty: quantity,
      id: `paper_${Date.now()}`,
    };
  }

  // Real broker integration stub
  // Example with Alpaca (commented)
  // const alpaca = new Alpaca({ keyId: process.env.BROKER_API_KEY, secretKey: process.env.BROKER_SECRET, paper: false });
  // const order = await alpaca.createOrder({ symbol, qty: quantity, side, type: 'market', time_in_force: 'gtc' });
  // return { status: order.status, avgPrice: Number(order.filled_avg_price) };

  // Integration not implemented: fall back to paper mode for safety/development.
  logger.warn('Requested live broker order but real broker integration is not implemented; falling back to paper fill.');
  return {
    status: 'filled',
    avgPrice: currentPrice,
    filledQty: quantity,
    id: `paper_fallback_${Date.now()}`,
  };
}

