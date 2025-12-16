import { Trade } from '../models/Trade.js';
import { User } from '../models/User.js';
import { fetchPrice, fetchHistory } from '../services/marketService.js';
import { placeOrder } from '../services/brokerService.js';
import { logger } from '../utils/logger.js';

function floorQuantity(thresholdAmount, price) {
  const qty = Math.floor(Number(thresholdAmount) / Number(price));
  return Number.isFinite(qty) ? qty : 0;
}

function computeTargetAndStop({ buyPrice, targetMultiplier, stopLossPct }) {
  const targetPrice = Number((buyPrice * targetMultiplier).toFixed(2));
  const stopLossPrice = Number((buyPrice * stopLossPct).toFixed(2));
  return { targetPrice, stopLossPrice };
}

export async function buy(req, res) {
  try {
    const { symbol, thresholdAmount, quantity: directQty, targetMultiplier = 1.4, stopLossPct = 0.95, userId } = req.body || {};
    if (!symbol) return res.status(400).json({ message: 'symbol is required' });

    let price;
    try {
      price = await fetchPrice(symbol);
    } catch (e) {
      // marketService validation errors should be treated as client errors
      if (/Invalid symbol|template detected|Symbol is required/i.test(e.message)) {
        logger.error('buy validation failed', { symbol, error: e.message });
        return res.status(400).json({ message: e.message });
      }
      throw e;
    }

    let quantity;
    let effectiveThreshold = thresholdAmount;
    if (directQty) {
      quantity = Number(directQty);
      if (!Number.isFinite(quantity) || quantity <= 0) return res.status(400).json({ message: 'quantity must be > 0' });
      effectiveThreshold = Number((quantity * price).toFixed(2));
    } else {
      if (effectiveThreshold == null) return res.status(400).json({ message: 'thresholdAmount or quantity required' });
      quantity = floorQuantity(effectiveThreshold, price);
      if (quantity <= 0) {
        return res.status(400).json({ message: 'Amount too low to buy at least 1 share at current price.' });
      }
    }

    // Deduct investment from user's balance
    if (userId) {
      const user = await User.findById(userId);
      const investment = Number((price * quantity).toFixed(2));
      if (user) {
        if (user.balance < investment) {
          return res.status(400).json({ message: 'Insufficient balance to buy stock.' });
        }
        user.balance -= investment;
        await user.save();
      }
    }

    let order;
    try {
      order = await placeOrder({ side: 'buy', symbol, quantity });
      if (order.status !== 'filled') throw new Error('Order not filled');
    } catch (orderErr) {
      // refund user if we deducted earlier
      if (userId) {
        try {
          const user = await User.findById(userId);
          if (user) {
            const refundAmount = Number((price * quantity).toFixed(2));
            user.balance = Number((user.balance + refundAmount).toFixed(2));
            await user.save();
            logger.info('Refunded user after order failure', { userId, refundAmount, newBalance: user.balance });
          }
        } catch (refundErr) {
          logger.error('Failed to refund user after order failure', { error: refundErr.message, userId });
        }
      }
      throw orderErr;
    }

    const buyPrice = Number(order.avgPrice);
    const { targetPrice, stopLossPrice } = computeTargetAndStop({ buyPrice, targetMultiplier, stopLossPct });
    const investment = Number((buyPrice * quantity).toFixed(2));

    const trade = await Trade.create({
      userId,
      symbol: String(symbol).toUpperCase(),
      thresholdAmount: Number(effectiveThreshold),
      buyPrice,
      quantity,
      investment,
      targetMultiplier: Number(targetMultiplier),
      targetPrice,
      stopLossPrice,
      status: 'OPEN',
      logs: [{ text: `Bought ${quantity} @ ${buyPrice}` }],
    });
    return res.json(trade);
  } catch (err) {
    logger.error('buy failed', { error: err.message });
    return res.status(500).json({ message: err.message || 'buy failed' });
  }
}

export async function list(req, res) {
  try {
    const { status, userId } = req.query || {};
    const filter = {};
    if (status) filter.status = status;
    if (userId) filter.userId = userId;
    const trades = await Trade.find(filter).sort({ createdAt: -1 });
    return res.json(trades);
  } catch (err) {
    logger.error('list trades failed', { error: err.message });
    return res.status(500).json({ message: 'failed to list trades' });
  }
}

export async function getOne(req, res) {
  try {
    const { id } = req.params;
    logger.info('getOne called', { id, method: req.method, url: req.url });
    
    // Validate ObjectId format
    if (!id || typeof id !== 'string' || id.length !== 24) {
      return res.status(400).json({ message: 'Invalid trade ID format' });
    }
    
    const trade = await Trade.findById(id);
    if (!trade) return res.status(404).json({ message: 'Trade not found' });
    return res.json(trade);
  } catch (err) {
    logger.error('get trade failed', { error: err.message, id: req.params.id });
    return res.status(500).json({ message: 'failed to get trade' });
  }
}

export async function sellNow(req, res) {
  try {
    const { id } = req.params;
    console.log('sellNow called with tradeId:', id);
    const trade = await Trade.findById(id);
    console.log('Trade found:', trade);
    if (!trade) return res.status(404).json({ message: 'Trade not found' });
    if (trade.status !== 'OPEN') {
      console.log('Trade not OPEN. Status:', trade.status);
      return res.status(400).json({ message: 'Trade not OPEN' });
    }

    const sellOrder = await placeOrder({ side: 'sell', symbol: trade.symbol, quantity: trade.quantity });
    const avgPrice = Number(sellOrder.avgPrice);
    trade.status = 'CLOSED';
    trade.closedAt = new Date();
    trade.closedReason = 'manual';
    trade.logs.push({ text: `Sold ${trade.quantity} @ ${avgPrice}` });
    await trade.save();

    // Add sale proceeds to user's balance
    logger.info('sellNow: Attempting to update user balance', { userId: trade.userId, amount: avgPrice * trade.quantity });
    if (trade.userId) {
      try {
        const user = await User.findById(trade.userId);
        if (user) {
          user.balance += avgPrice * trade.quantity;
          await user.save();
          logger.info('sellNow: User balance updated', { userId: user._id, newBalance: user.balance });
        } else {
          logger.warn('sellNow: User not found for trade', { userId: trade.userId });
        }
      } catch (e) {
        logger.error('sellNow: Error updating user balance', { error: e.message, userId: trade.userId });
      }
    }

    return res.json(trade);
  } catch (err) {
    logger.error('sellNow failed', { error: err.message });
    return res.status(500).json({ message: 'failed to sell' });
  }
}

export async function checkSell(req, res) {
  try {
    const openTrades = await Trade.find({ status: 'OPEN' });
    const results = [];
    for (const t of openTrades) {
      // Respect per-trade manual-exit setting: do not auto-sell trades where
      // `autoExitDisabled` is true (these were created by automation and should
      // only be sold manually by the user).
      if (t.autoExitDisabled) {
        results.push({ id: t.id, action: 'skipped_manual_only' });
        continue;
      }
      const price = await fetchPrice(t.symbol);
      if (price >= t.targetPrice) {
        const order = await placeOrder({ side: 'sell', symbol: t.symbol, quantity: t.quantity });
        t.status = 'CLOSED';
        t.closedAt = new Date();
        t.closedReason = 'target';
        t.logs.push({ text: `Auto-sold at target ${order.avgPrice}` });
        await t.save();
        // Add sale proceeds to user's balance
        logger.info('checkSell: Attempting to update user balance', { userId: t.userId, amount: Number(order.avgPrice) * t.quantity });
        if (t.userId) {
          try {
            const user = await User.findById(t.userId);
            if (user) {
              user.balance += Number(order.avgPrice) * t.quantity;
              await user.save();
              logger.info('checkSell: User balance updated', { userId: user._id, newBalance: user.balance });
            } else {
              logger.warn('checkSell: User not found for trade', { userId: t.userId });
            }
          } catch (e) {
            logger.error('checkSell: Error updating user balance', { error: e.message, userId: t.userId });
          }
        }
        results.push({ id: t.id, action: 'sold_target' });
      } else if (price <= t.stopLossPrice) {
        const order = await placeOrder({ side: 'sell', symbol: t.symbol, quantity: t.quantity });
        t.status = 'CLOSED';
        t.closedAt = new Date();
        t.closedReason = 'stop';
        t.logs.push({ text: `Auto-sold at stop ${order.avgPrice}` });
        await t.save();
        // Add sale proceeds to user's balance
        logger.info('checkSell: Attempting to update user balance', { userId: t.userId, amount: Number(order.avgPrice) * t.quantity });
        if (t.userId) {
          try {
            const user = await User.findById(t.userId);
            if (user) {
              user.balance += Number(order.avgPrice) * t.quantity;
              await user.save();
              logger.info('checkSell: User balance updated', { userId: user._id, newBalance: user.balance });
            } else {
              logger.warn('checkSell: User not found for trade', { userId: t.userId });
            }
          } catch (e) {
            logger.error('checkSell: Error updating user balance', { error: e.message, userId: t.userId });
          }
        }
        results.push({ id: t.id, action: 'sold_stop' });
      } else {
        results.push({ id: t.id, action: 'hold' });
      }
    }
    return res.json({ checked: openTrades.length, results });
  } catch (err) {
    logger.error('checkSell failed', { error: err.message });
    return res.status(500).json({ message: 'failed to check sells' });
  }
}

export async function priceHistory(req, res) {
  try {
    const { symbol } = req.params;
    const history = await fetchHistory(symbol);
    return res.json({ symbol: symbol.toUpperCase(), history });
  } catch (err) {
    logger.error('priceHistory failed', { error: err.message });
    return res.status(500).json({ message: 'failed to fetch history' });
  }
}

// Pure helpers exported for tests
export const __test = { floorQuantity, computeTargetAndStop };

