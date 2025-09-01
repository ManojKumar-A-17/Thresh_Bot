import axios from 'axios';
import { logger } from '../utils/logger.js';
import dotenv from 'dotenv';
dotenv.config();


const marketApi = (process.env.MARKET_API || 'alpha').toLowerCase();
const apiKey = process.env.MARKET_API_KEY || '';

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
fetchPrice(symbol) {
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

  if (!apiKey) {
    // Fallback stub price to allow local development without keys
    const fallback = 100 + Math.random() * 50;
    logger.warn('MARKET_API_KEY missing; returning stub price', { symbol: sanitized, price: fallback });
    return Number(fallback.toFixed(2));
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
      return Number(price.toFixed(2));
    }

    if (marketApi === 'finnhub') {
      const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(sanitized)}&token=${apiKey}`;
      const { data } = await axios.get(url, { timeout: 10_000 });
      const price = Number(data?.c);
      if (!price || Number.isNaN(price)) throw new Error('Invalid response from Finnhub');
      return Number(price.toFixed(2));
    }

    throw new Error(`Unsupported MARKET_API: ${marketApi}`);
  } catch (err) {
    // Distinguish between validation errors (rethrow) and external/API errors
    if (/Invalid symbol|template detected|Symbol is required/i.test(err.message)) {
      logger.error('fetchPrice validation error', { symbol: sanitized, error: err.message });
      throw err;
    }

    logger.error('fetchPrice failed', { symbol: sanitized, error: err.message });
    // Soft-fail with stubbed price for dev resilience when external API fails
    const fallback = 100 + Math.random() * 50;
    return Number(fallback.toFixed(2));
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

