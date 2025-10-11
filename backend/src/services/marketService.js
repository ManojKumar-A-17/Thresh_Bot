import axios from 'axios';
import { logger } from '../utils/logger.js';
import dotenv from 'dotenv';
dotenv.config();

const marketApi = (process.env.MARKET_API || 'alpha').toLowerCase();
const apiKey = process.env.MARKET_API_KEY || '';

// Price cache to reduce API calls
const priceCache = new Map();
// Reduced default cache duration to 20s (from 60s) for more responsive automation
const CACHE_DURATION = Number(process.env.PRICE_CACHE_MS || 20000);
const RATE_LIMIT_DELAY = 12000; // 12 seconds between API calls (5 calls per minute = 12s interval)
let lastApiCall = 0;
// Track consecutive failures per symbol to throttle warning logs
const failureCounters = new Map();

function isTemplateLike(s) {
  // detect n8n template strings or obvious template markers
  return /\{\{.*\}\}|\$\{.*\}|\$json|\{\$json/i.test(s);
}

function isValidSymbol(sym) {
  // Allow common equity symbols and simple index symbols (letters, numbers, ., -, ^)
  // Uppercased already when passed in.
  return /^[A-Z0-9.\-^]{1,16}$/.test(sym);
}

export async function 
fetchPrice(symbol, options = {}) {
  const { bypassCache = false } = options;
  const sanitized = String(symbol || '').trim().toUpperCase();
  if (!sanitized) {
    throw new Error('Symbol is required');
  }

  if (isTemplateLike(sanitized)) {
    // Template strings mean the workflow didn't resolve values before sending.
    throw new Error(`Invalid symbol (template detected): ${sanitized}`);
  }

  if (!isValidSymbol(sanitized)) {
    throw new Error(`Invalid symbol format: ${sanitized}`);
  }

  // Check cache first (unless bypass requested)
  const cacheKey = sanitized;
  const cached = priceCache.get(cacheKey);
  if (!bypassCache && cached && (Date.now() - cached.timestamp) < CACHE_DURATION) {
    logger.debug('Using cached price', { 
      symbol: sanitized, 
      price: cached.price, 
      age: Math.round((Date.now() - cached.timestamp) / 1000) + 's' 
    });
    return cached.price;
  }

  if (bypassCache) {
    logger.info('Cache bypass requested, fetching fresh price', { symbol: sanitized });
  }

  if (!apiKey) {
    // Fallback stub price to allow local development without keys
    const fallback = 100 + Math.random() * 50;
    logger.warn('MARKET_API_KEY missing; returning stub price', { symbol: sanitized, price: fallback });
    return Number(fallback.toFixed(2));
  }

  // Rate limiting: ensure minimum time between API calls
  const now = Date.now();
  const timeSinceLastCall = now - lastApiCall;
  if (timeSinceLastCall < RATE_LIMIT_DELAY) {
    const waitTime = RATE_LIMIT_DELAY - timeSinceLastCall;
    logger.debug('Rate limiting: waiting before API call', { waitTime, symbol: sanitized });
    await new Promise(resolve => setTimeout(resolve, waitTime));
  }

  try {
    if (marketApi === 'alpha') {
      const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(
        sanitized
      )}&apikey=${apiKey}`;
      // Simple retry for transient network/DNS errors
      let data;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const resp = await axios.get(url, { timeout: 10_000 });
          data = resp.data;
          break;
        } catch (err) {
          // if last attempt, rethrow to be handled by outer catch
          if (attempt === 1) throw err;
          // small backoff
          await new Promise((res) => setTimeout(res, 500));
        }
      }
      const price = Number(data?.['Global Quote']?.['05. price']);
      if (!price || Number.isNaN(price)) throw new Error('Invalid response from Alpha Vantage');
      
      // Update cache and last API call time
      lastApiCall = Date.now();
      const finalPrice = Number(price.toFixed(2));
      priceCache.set(cacheKey, { price: finalPrice, timestamp: Date.now() });
      
      logger.info('Fetched fresh price from Alpha Vantage', { 
        symbol: sanitized, 
        price: finalPrice, 
        bypassCache 
      });
      
      return finalPrice;
    }

    if (marketApi === 'finnhub') {
      const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(sanitized)}&token=${apiKey}`;
      const { data } = await axios.get(url, { timeout: 10_000 });
      const price = Number(data?.c);
      if (!price || Number.isNaN(price)) throw new Error('Invalid response from Finnhub');
      
      // Update cache and last API call time
      lastApiCall = Date.now();
      const finalPrice = Number(price.toFixed(2));
      priceCache.set(cacheKey, { price: finalPrice, timestamp: Date.now() });
      
      logger.info('Fetched fresh price from Finnhub', { 
        symbol: sanitized, 
        price: finalPrice, 
        bypassCache 
      });
      
      return finalPrice;
    }

    throw new Error(`Unsupported MARKET_API: ${marketApi}`);
  } catch (err) {
    // Distinguish between validation errors (rethrow) and external/API errors
    if (/Invalid symbol|template detected|Symbol is required/i.test(err.message)) {
      logger.error('fetchPrice validation error', { symbol: sanitized, error: err.message });
      throw err;
    }

    // Check if we have a cached price to use as fallback
    const cached = priceCache.get(cacheKey);
    if (cached) {
      // Only warn occasionally to reduce log noise under vendor rate-limits
      const failures = (failureCounters.get(cacheKey) || 0) + 1;
      failureCounters.set(cacheKey, failures);
      const logPayload = { 
        symbol: sanitized, 
        cachedPrice: cached.price, 
        age: Math.round((Date.now() - cached.timestamp) / 1000) + 's',
        bypassCache
      };
      
      if (failures % 5 === 0) {
        logger.warn('API failed repeatedly, continuing with cached price', { ...logPayload, failures });
      } else {
        logger.debug('API failed, using cached price', logPayload);
      }
      return cached.price;
    }

    logger.error('fetchPrice failed (no cache available)', { symbol: sanitized, error: err.message });
    // Soft-fail with stubbed price for dev resilience when external API fails
    const fallback = 100 + Math.random() * 50;
    const finalPrice = Number(fallback.toFixed(2));
    
    // Cache the fallback price to avoid repeated API calls during failures
    priceCache.set(cacheKey, { price: finalPrice, timestamp: Date.now() });
    // Reset failure counter after providing a fallback
    failureCounters.set(cacheKey, 0);
    
    return finalPrice;
  }
}

export async function fetchHistory(symbol, points = 20) {
  // Simple synthetic history for MVP; replace with real API call later
  const base = await fetchPrice(symbol);
  
  const history = Array.from({ length: points }, (_, i) => {
    const noise = (Math.sin(i / 2) + Math.random() - 0.5) * 2;
    const price = Math.max(0.01, base + noise);
    return Number(price.toFixed(2));
  });
  return history;
}

// Function to clear price cache (useful for testing or manual cache invalidation)
export function clearPriceCache(symbol = null) {
  if (symbol) {
    const key = String(symbol).trim().toUpperCase();
    const removed = priceCache.delete(key);
    logger.info(`Price cache cleared for symbol: ${key}`, { removed });
    return { cleared: removed ? [key] : [] };
  }
  
  const cachedSymbols = Array.from(priceCache.keys());
  priceCache.clear();
  logger.info('Full price cache cleared', { symbols: cachedSymbols });
  return { cleared: cachedSymbols };
}

// Function to get cache statistics
export function getCacheStats() {
  const now = Date.now();
  const stats = {
    size: priceCache.size,
    entries: Array.from(priceCache.entries()).map(([symbol, data]) => ({
      symbol,
      price: data.price,
      age: now - data.timestamp,
      ageSeconds: Math.round((now - data.timestamp) / 1000),
      isExpired: (now - data.timestamp) >= CACHE_DURATION
    }))
  };
  return stats;
}

