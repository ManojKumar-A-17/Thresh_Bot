import express from 'express';
import { clearPriceCache, getCacheStats } from '../services/marketService.js';
import { auth } from '../middleware/auth.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

// Get cache statistics
router.get('/cache', auth, async (req, res) => {
  try {
    const stats = getCacheStats();
    return res.status(200).json({ success: true, data: stats });
  } catch (error) {
    logger.error('Error getting cache stats', { error: error.message });
    return res.status(500).json({ success: false, error: 'Failed to get cache statistics' });
  }
});

// Clear price cache (all symbols or specific symbol)
router.delete('/cache', auth, async (req, res) => {
  try {
    const { symbol } = req.query;
    const result = clearPriceCache(symbol || null);
    return res.status(200).json({ 
      success: true, 
      message: symbol ? `Cache cleared for symbol: ${symbol}` : 'Full cache cleared',
      data: result
    });
  } catch (error) {
    logger.error('Error clearing price cache', { error: error.message, symbol: req.query.symbol });
    return res.status(500).json({ success: false, error: 'Failed to clear price cache' });
  }
});

export default router;