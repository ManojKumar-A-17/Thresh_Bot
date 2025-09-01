import { Router } from 'express';
import { buy, list, getOne, sellNow, checkSell, priceHistory } from '../controllers/tradeController.js';

const router = Router();

// Specific routes must come before parameterized routes
router.post('/trades/buy', buy);
router.get('/trades', list);
router.get('/check-sell', checkSell);
router.get('/market/history/:symbol', priceHistory);

// Parameterized routes come last
router.get('/trades/:id', getOne);
router.post('/trades/:id/sell', sellNow);

export default router;

