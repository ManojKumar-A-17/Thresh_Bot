import express from 'express';
import { User } from '../models/User.js';
import { Trade } from '../models/Trade.js';
import { AutomationRule } from '../models/AutomationRule.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

// Get all users (for development only - remove in production)
router.get('/users', async (req, res) => {
  try {
    // Only allow in development mode
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ error: 'Not available in production mode' });
    }
    
    const users = await User.find({}).select('-password'); // Exclude passwords
    res.json(users);
  } catch (error) {
    logger.error('Error fetching users', { error: error.message });
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all trades (for development only - remove in production)
router.get('/trades', async (req, res) => {
  try {
    // Only allow in development mode
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ error: 'Not available in production mode' });
    }
    
    const trades = await Trade.find({});
    res.json(trades);
  } catch (error) {
    logger.error('Error fetching trades', { error: error.message });
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all automation rules (for development only - remove in production)
router.get('/automation-rules', async (req, res) => {
  try {
    // Only allow in development mode
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ error: 'Not available in production mode' });
    }
    
    const rules = await AutomationRule.find({});
    res.json(rules);
  } catch (error) {
    logger.error('Error fetching automation rules', { error: error.message });
    res.status(500).json({ error: 'Server error' });
  }
});

// Get database stats
router.get('/stats', async (req, res) => {
  try {
    // Only allow in development mode
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ error: 'Not available in production mode' });
    }
    
    const userCount = await User.countDocuments();
    const tradeCount = await Trade.countDocuments();
    const openTradeCount = await Trade.countDocuments({ status: 'OPEN' });
    const closedTradeCount = await Trade.countDocuments({ status: 'CLOSED' });
    const automationRuleCount = await AutomationRule.countDocuments();
    const buyRuleCount = await AutomationRule.countDocuments({ type: 'buy' });
    const sellRuleCount = await AutomationRule.countDocuments({ type: 'sell' });
    
    res.json({
      users: userCount,
      trades: {
        total: tradeCount,
        open: openTradeCount,
        closed: closedTradeCount
      },
      automationRules: {
        total: automationRuleCount,
        buy: buyRuleCount,
        sell: sellRuleCount
      }
    });
  } catch (error) {
    logger.error('Error fetching database stats', { error: error.message });
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;