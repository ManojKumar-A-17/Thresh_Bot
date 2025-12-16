import { AutomationRule } from '../models/AutomationRule.js';
import { User } from '../models/User.js';
import { Trade } from '../models/Trade.js';
import { fetchPrice } from '../services/marketService.js';
import { placeOrder } from '../services/brokerService.js';
import { logger } from '../utils/logger.js';

// Get all automation rules for a user
export const getUserRules = async (req, res) => {
  try {
    const userId = req.user.id;
    const rules = await AutomationRule.find({ userId });
    
    res.status(200).json({ success: true, data: rules });
  } catch (error) {
    logger.error('Error fetching user automation rules', { error: error.message });
    res.status(500).json({ success: false, error: 'Failed to fetch automation rules' });
  }
};

// Create a new automation rule (buy or sell)
export const createRule = async (req, res) => {
  try {
    const userId = req.user.id;
    const { symbol, type, threshold, amount, interval } = req.body;
    
    if (!symbol || !type || !threshold || !amount) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }
    
    if (type !== 'buy' && type !== 'sell') {
      return res.status(400).json({ success: false, error: 'Type must be buy or sell' });
    }
    
    // Check if user has enough balance (for buy rules)
    if (type === 'buy') {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ success: false, error: 'User not found' });
      }
      
      if (user.balance < amount) {
        return res.status(400).json({ 
          success: false, 
          error: 'Insufficient balance for automation rule'
        });
      }
    }
    
    // Create the new rule
    const newRule = await AutomationRule.create({
      userId,
      symbol,
      type,
      threshold: Number(threshold),
      amount: Number(amount),
      interval: Number(interval) || 5,
      enabled: true,
    });
    
    res.status(201).json({
      success: true,
      data: newRule
    });
    
  } catch (error) {
    logger.error('Error creating automation rule', { error: error.message });
    res.status(500).json({ success: false, error: 'Failed to create automation rule' });
  }
};

// Update an existing automation rule
export const updateRule = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { symbol, type, threshold, amount, interval, enabled } = req.body;
    
    // Find the existing rule
    const rule = await AutomationRule.findOne({ _id: id, userId });
    
    if (!rule) {
      return res.status(404).json({ success: false, error: 'Rule not found' });
    }
    
    // Update the fields
    if (symbol) rule.symbol = symbol.toUpperCase();
    if (type && (type === 'buy' || type === 'sell')) rule.type = type;
    if (threshold !== undefined) rule.threshold = Number(threshold);
    if (amount !== undefined) rule.amount = Number(amount);
    if (interval !== undefined) rule.interval = Number(interval);
    if (enabled !== undefined) rule.enabled = Boolean(enabled);
    
    // Save the updated rule
    await rule.save();
    
    res.status(200).json({
      success: true,
      data: rule
    });
    
  } catch (error) {
    logger.error('Error updating automation rule', { error: error.message });
    res.status(500).json({ success: false, error: 'Failed to update automation rule' });
  }
};

// Delete an automation rule
export const deleteRule = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    
    const rule = await AutomationRule.findOneAndDelete({ _id: id, userId });
    
    if (!rule) {
      return res.status(404).json({ success: false, error: 'Rule not found' });
    }
    
    res.status(200).json({
      success: true,
      data: {}
    });
    
  } catch (error) {
    logger.error('Error deleting automation rule', { error: error.message });
    res.status(500).json({ success: false, error: 'Failed to delete automation rule' });
  }
};

// Process all automation rules (to be called by a scheduler)
export const processRules = async () => {
  try {
    logger.info('Processing automation rules...');
    const now = new Date();
    
    // Find all enabled rules that haven't been checked in their interval
    const rules = await AutomationRule.find({
      enabled: true,
      $or: [
        { lastChecked: null },
        { lastChecked: { $lt: new Date(now - 60000) } } // At least 1 minute ago
      ]
    });
    
    logger.info(`Found ${rules.length} automation rules to process`);
    
    for (const rule of rules) {
      try {
        // Update lastChecked timestamp
        rule.lastChecked = now;
        await rule.save();
        
        // Get current price for the symbol - bypass cache for automation checks
        logger.info(`Checking rule ${rule._id} for ${rule.symbol} (${rule.type} at ${rule.threshold})`, { 
          ruleId: rule._id,
          symbol: rule.symbol,
          type: rule.type,
          threshold: rule.threshold,
          userId: rule.userId
        });
        
        const price = await fetchPrice(rule.symbol, { bypassCache: true });
        
        if (!price) {
          logger.warn(`Failed to get price for ${rule.symbol}`);
          continue;
        }
        
        logger.info(`Current price for ${rule.symbol}: ${price}`, { 
          symbol: rule.symbol, 
          currentPrice: price,
          threshold: rule.threshold,
          condition: rule.type === 'buy' ? `${price} <= ${rule.threshold}` : `${price} >= ${rule.threshold}`
        });
        
        // Process buy rule
        if (rule.type === 'buy' && price <= rule.threshold) {
          logger.info(`Buy condition met for ${rule.symbol}: ${price} <= ${rule.threshold}`);
          await processBuyRule(rule, price);
        }
        
        // Process sell rule
        if (rule.type === 'sell' && price >= rule.threshold) {
          logger.info(`Sell condition met for ${rule.symbol}: ${price} >= ${rule.threshold}`);
          await processSellRule(rule, price);
        }
        
      } catch (error) {
        logger.error('Error processing individual automation rule', { 
          ruleId: rule._id, 
          error: error.message 
        });
      }
    }
    
  } catch (error) {
    logger.error('Error processing automation rules', { error: error.message });
  }
};

// HTTP handler to trigger processing from schedulers like n8n
export const triggerProcessing = async (req, res) => {
  try {
    await processRules();
    return res.status(200).json({ success: true });
  } catch (error) {
    logger.error('Error in triggerProcessing', { error: error.message });
    return res.status(500).json({ success: false, error: 'Failed to process automation rules' });
  }
};

// Helper function to process buy rules
const processBuyRule = async (rule, currentPrice) => {
  try {
    const user = await User.findById(rule.userId);
    if (!user) {
      logger.warn('User not found for buy automation rule', { userId: rule.userId });
      return;
    }
    
    // Check if user has enough balance
    if (user.balance < rule.amount) {
      logger.warn('Insufficient balance for buy automation rule', { 
        userId: rule.userId, 
        balance: user.balance,
        required: rule.amount
      });
      return;
    }
    
    // Calculate quantity based on current price
    const quantity = Math.floor((rule.amount / currentPrice) * 100) / 100;
    
    if (quantity <= 0) {
      logger.warn('Buy quantity too small', { amount: rule.amount, price: currentPrice });
      return;
    }
    
    // Place the order
    const order = await placeOrder({
      side: 'buy',
      symbol: rule.symbol,
      quantity,
      userId: rule.userId
    });
    
    // Update user balance (deduct exact fill value for consistency)
    const fillPrice = Number(order.avgPrice ?? currentPrice);
    const investment = Number((fillPrice * quantity).toFixed(2));
    user.balance = Number((user.balance - investment).toFixed(2));
    await user.save();

    // Create a Trade document so the UI can display this automated buy
    try {
      const { targetMultiplier = 1.4, stopLossPct = 0.95 } = rule; // optional fields on rule
      const buyPrice = fillPrice;
      const targetPrice = Number((buyPrice * Number(targetMultiplier || 1.4)).toFixed(2));
      const stopLossPrice = Number((buyPrice * Number(stopLossPct || 0.95)).toFixed(2));

      await Trade.create({
        userId: rule.userId,
        symbol: String(rule.symbol).toUpperCase(),
        thresholdAmount: Number(rule.amount),
        buyPrice,
        quantity,
        investment,
        targetMultiplier: Number(targetMultiplier || 1.4),
        targetPrice,
        stopLossPrice,
        status: 'OPEN',
        // Disable automatic exits for automation-created buys so the user must
        // press the Sell button to close the position (per user request).
        autoExitDisabled: true,
        logs: [{ text: `Auto-buy ${quantity} @ ${buyPrice}` }],
      });
    } catch (tradeErr) {
      logger.error('Failed to create Trade for auto-buy', { error: tradeErr.message, ruleId: rule._id });
    }

    // Update the rule's lastTriggered timestamp
    rule.lastTriggered = new Date();
    await rule.save();
    
    logger.info('Auto-buy rule executed successfully', {
      ruleId: rule._id,
      symbol: rule.symbol,
      quantity,
      price: fillPrice,
      totalCost: investment
    });
    
  } catch (error) {
    logger.error('Error executing buy automation rule', {
      ruleId: rule._id,
      error: error.message
    });
  }
};

// Helper function to process sell rules
const processSellRule = async (rule, currentPrice) => {
  try {
    // Get user's current position in this stock
    // NOTE: ignore very recently created trades to avoid selling immediately
    // after an automated buy (race condition between buy and sell rules).
    const holdings = await Trade.find({
      userId: rule.userId,
      symbol: rule.symbol,
      status: 'OPEN'
    });

    if (!holdings || holdings.length === 0) {
      logger.info('No open positions found for sell rule', {
        userId: rule.userId,
        symbol: rule.symbol
      });
      return;
    }

    // Exclude trades created within the last 30 seconds to prevent immediate sell
    const now = new Date();
    const MIN_TRADE_AGE_MS = 30 * 1000; // 30 seconds
    const cutoff = new Date(now - MIN_TRADE_AGE_MS);
    const sellableHoldings = holdings
      .filter(h => new Date(h.createdAt) < cutoff)
      .filter(h => !h.autoExitDisabled);

    if (!sellableHoldings || sellableHoldings.length === 0) {
      logger.info('No sellable positions (all positions are too recent). Skipping auto-sell to avoid immediate sell after a buy', {
        userId: rule.userId,
        symbol: rule.symbol
      });
      return;
    }

    // Calculate total quantity held (only from sellable holdings)
    const totalQuantity = sellableHoldings.reduce((sum, trade) => sum + trade.quantity, 0);
    
    // Calculate quantity to sell based on percentage
    const sellPercentage = rule.amount / 100;
    const quantityToSell = Math.floor((totalQuantity * sellPercentage) * 100) / 100;
    
    if (quantityToSell <= 0) {
      logger.warn('Sell quantity too small', { 
        totalQuantity, 
        sellPercentage: rule.amount
      });
      return;
    }
    
    // Place the sell order
    const order = await placeOrder({
      side: 'sell',
      symbol: rule.symbol,
      quantity: quantityToSell,
      userId: rule.userId
    });
    
    // Update user's balance with proceeds and update Trade documents
    const user = await User.findById(rule.userId);
    const fillPrice = Number(order.avgPrice ?? currentPrice);
    const proceeds = Number((quantityToSell * fillPrice).toFixed(2));
    if (user) {
      user.balance = Number((user.balance + proceeds).toFixed(2));
      await user.save();

      logger.info('User balance updated after auto-sell', {
        userId: user._id,
        proceeds,
        newBalance: user.balance
      });
    }

    // Walk through holdings (FIFO) and reduce/close until quantityToSell is satisfied
    try {
      let remaining = quantityToSell;
      const fifo = sellableHoldings.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      for (const trade of fifo) {
        if (remaining <= 0) break;
        const reduceQty = Math.min(trade.quantity, remaining);
        const logText = `Auto-sell ${reduceQty} @ ${fillPrice}`;
        if (reduceQty === trade.quantity) {
          trade.status = 'CLOSED';
          trade.closedAt = new Date();
          trade.closedReason = 'automation';
          trade.logs.push({ text: logText });
        } else {
          // Partial close: reduce position and keep OPEN
          trade.quantity = Number((trade.quantity - reduceQty).toFixed(2));
          trade.investment = Number((trade.buyPrice * trade.quantity).toFixed(2));
          trade.logs.push({ text: `${logText} (partial)` });
        }
        await trade.save();
        remaining = Number((remaining - reduceQty).toFixed(2));
      }
    } catch (updateErr) {
      logger.error('Failed to update trades for auto-sell', { error: updateErr.message, ruleId: rule._id });
    }
    
    // Update the rule's lastTriggered timestamp
    rule.lastTriggered = new Date();
    await rule.save();
    
    logger.info('Auto-sell rule executed successfully', {
      ruleId: rule._id,
      symbol: rule.symbol,
      quantity: quantityToSell,
      price: currentPrice,
      proceeds: quantityToSell * currentPrice
    });
    
  } catch (error) {
    logger.error('Error executing sell automation rule', {
      ruleId: rule._id,
      error: error.message
    });
  }
};
