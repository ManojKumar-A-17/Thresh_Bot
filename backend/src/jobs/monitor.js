import { Trade } from '../models/Trade.js';
import { User } from '../models/User.js';
import { fetchPrice } from '../services/marketService.js';
import { placeOrder } from '../services/brokerService.js';
import { logger } from '../utils/logger.js';

let intervalHandle = null;

export function startMonitor({ intervalMs = 30000 } = {}) {
  if (intervalHandle) return; // avoid double-start
  intervalHandle = setInterval(async () => {
    try {
      const openTrades = await Trade.find({ status: 'OPEN' });
      logger.info(`Monitoring ${openTrades.length} open trades`);
      // Don't allow monitor to sell trades that were just created to avoid
      // race conditions where an auto-buy is immediately picked up by the monitor.
      const now = new Date();
      const MIN_TRADE_AGE_MS = 30 * 1000; // 30 seconds
      const cutoff = new Date(now - MIN_TRADE_AGE_MS);

      for (const t of openTrades) {
        if (t.createdAt && new Date(t.createdAt) >= cutoff) {
          logger.debug('monitor: Skipping very recent trade to avoid immediate sell', { tradeId: t._id, symbol: t.symbol, createdAt: t.createdAt });
          continue;
        }
        if (t.autoExitDisabled) {
          logger.debug('monitor: Skipping trade because autoExitDisabled is set', { tradeId: t._id, symbol: t.symbol });
          continue;
        }
        // Bypass cache to get fresh prices for trade monitoring
        const price = await fetchPrice(t.symbol, { bypassCache: true });
        logger.debug(`Monitor checking ${t.symbol}: current=${price}, target=${t.targetPrice}, stop=${t.stopLossPrice}`);
        if (price >= t.targetPrice) {
          const order = await placeOrder({ side: 'sell', symbol: t.symbol, quantity: t.quantity });
          t.status = 'CLOSED';
          t.closedAt = new Date();
          t.closedReason = 'target';
          t.logs.push({ text: `Monitor sold at target ${order.avgPrice}` });
          await t.save();
          logger.info('Trade closed at target', { id: t.id, symbol: t.symbol });
          // Credit sale proceeds to user's balance
          logger.info('monitor: Attempting to update user balance', { userId: t.userId, amount: Number(order.avgPrice) * t.quantity });
          if (t.userId) {
            try {
              const user = await User.findById(t.userId);
              if (user) {
                user.balance += Number(order.avgPrice) * t.quantity;
                await user.save();
                logger.info('monitor: User balance updated', { userId: user._id, newBalance: user.balance });
              } else {
                logger.warn('monitor: User not found for trade', { userId: t.userId });
              }
            } catch (e) {
              logger.error('monitor: Error updating user balance', { error: e.message, userId: t.userId });
            }
          }
        } else if (price <= t.stopLossPrice) {
          const order = await placeOrder({ side: 'sell', symbol: t.symbol, quantity: t.quantity });
          t.status = 'CLOSED';
          t.closedAt = new Date();
          t.closedReason = 'stop';
          t.logs.push({ text: `Monitor sold at stop ${order.avgPrice}` });
          await t.save();
          logger.info('Trade closed at stop', { id: t.id, symbol: t.symbol });
          // Credit sale proceeds to user's balance
          logger.info('monitor: Attempting to update user balance', { userId: t.userId, amount: Number(order.avgPrice) * t.quantity });
          if (t.userId) {
            try {
              const user = await User.findById(t.userId);
              if (user) {
                user.balance += Number(order.avgPrice) * t.quantity;
                await user.save();
                logger.info('monitor: User balance updated', { userId: user._id, newBalance: user.balance });
              } else {
                logger.warn('monitor: User not found for trade', { userId: t.userId });
              }
            } catch (e) {
              logger.error('monitor: Error updating user balance', { error: e.message, userId: t.userId });
            }
          }
        }
      }
    } catch (err) {
      logger.error('monitor loop error', { error: err.message });
    }
  }, intervalMs);
}

export function stopMonitor() {
  if (intervalHandle) clearInterval(intervalHandle);
  intervalHandle = null;
}

