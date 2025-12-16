# Thresh Bot – Functional Specification (FS Report)

Version: 1.0  
Date: 2025-10-28  
Project: Thresh Bot (AI_Stock_Agent-main)

---

## 1. Executive Summary

Thresh Bot is a full‑stack trading web application that automates buy/sell actions based on configurable rules and manages open positions against target/stop thresholds. It includes:
- A React + Vite frontend for authentication, dashboards, and automation settings.
- A Node.js + Express backend with MongoDB for users, trades, and automation rules.
- A market-price service with caching and rate‑limit handling; default paper trading for safety.
- A background monitor for automatic exits at target/stop levels.

[Image Placeholder: Product overview hero image]

---

## 2. Scope and Goals

- Allow authenticated users to:
  - Purchase stocks manually (paper by default) and view trade history.
  - Define automation rules per symbol to auto‑buy below a threshold or auto‑sell above a threshold.
  - Set per‑trade target multiplier and stop‑loss percentage for automated exits.
- Provide a safe development experience:
  - Paper trading enabled by default.
  - Market data falls back to stub prices if API keys are missing.
- Support simple scheduling:
  - Backend timers check rules every minute and monitor positions every 5 seconds.
  - Optional external scheduler (n8n) may trigger processing via API.

Out of scope (v1): Real broker execution, options/futures, multi‑asset portfolios beyond simple equities, complex order types.

---

## 3. Stakeholders and Personas

- End users: Retail traders wanting automated threshold‑based strategies.
- Admin/Operator: Maintains deployment, keys, and environment.
- Developer: Extends features, integrations, and monitoring.

---

## 4. System Overview

- Frontend: Vite + React + TypeScript UI with protected routes.
- Backend: Express server, JWT auth, Mongoose models.
- Database: MongoDB.
- Services: Market price fetcher (Alpha Vantage or Finnhub), broker service (paper by default).
- Jobs: Rule processor (minute cadence) and position monitor (5s cadence).

[Image Placeholder: High‑level architecture diagram]

---

## 5. Architecture and Components

### 5.1 Frontend (React/Vite)
- Auth context (`frontend/src/context/AuthContext.tsx`).
- Pages: Dashboard, Buy, Stocks, AutomationSettings, Login/Signup, Profile.
- Services: `automationService.ts`, `stockService.ts`, `tradeService.ts` for API calls.

[Image Placeholder: Frontend sitemap / navigation flow]

### 5.2 Backend (Node/Express)
- Entry: `backend/server.js` wires routes and starts timers.
- Routes: `/api`, `/api/auth`, `/api/automation`, `/api/market`, `/api/debug`.
- Controllers: `tradeController.js`, `automationController.js`, `authController.js`.
- Models: `User.js`, `Trade.js`, `AutomationRule.js`.
- Jobs: `jobs/monitor.js` for target/stop handling.
- Services: `marketService.js` (price, cache), `brokerService.js` (paper fill).

[Image Placeholder: Backend component diagram]

---

## 6. Data Model

### 6.1 User
- Fields (typical): email, password hash, balance, timestamps.
- Balance is updated on buy (debit) and sell (credit).

### 6.2 Trade (`backend/src/models/Trade.js`)
- Core fields: userId, symbol, buyPrice, quantity, investment, targetMultiplier, targetPrice, stopLossPrice, status (OPEN/CLOSED), logs[], timestamps.

### 6.3 AutomationRule (`backend/src/models/AutomationRule.js`)
- userId (owner), symbol (uppercased), type ('buy' | 'sell'), threshold (price), amount, interval (minutes), enabled, lastChecked, lastTriggered, timestamps.
- Semantics:
  - For buy: `amount` is dollars to invest per trigger.
  - For sell: `amount` is percentage of current holdings to sell.

[Image Placeholder: ER diagram]

---

## 7. Core Flows

### 7.1 Manual Buy (API)
- Endpoint: POST `/api/buy` (implemented in `tradeController.buy`).
- Input: `symbol` and either `thresholdAmount` (dollars) or `quantity`. Optional: `targetMultiplier` (default 1.4), `stopLossPct` (default 0.95), `userId`.
- Steps:
  1) Fetch current price (validation + fallback handling).
  2) Compute quantity (from `thresholdAmount`) or use provided `quantity`.
  3) Verify and deduct user balance.
  4) Place order via broker service (paper fill).
  5) Create Trade with computed target/stop levels.

### 7.2 Automation Rule Processing
- Scheduler: `setInterval(processRules, 60000)` in `backend/server.js`.
- Engine: `automationController.processRules()`
  - Select enabled rules with `lastChecked` at least ~1 minute ago.
  - Fetch fresh price with cache bypass.
  - Buy rule: if `price <= threshold`, invest `amount`, quantity rounded to 2 decimals.
  - Sell rule: if `price >= threshold`, sell `amount%` of holdings (FIFO across OPEN trades).
  - Update balance, trades, and `lastTriggered`.
- Manual trigger: POST `/api/automation/process` (auth required).
- Optional scheduler: n8n may call the same endpoint.

### 7.3 Position Monitor (Targets/Stops)
- Started by `startMonitor({ intervalMs: 5000 })`.
- Loops through OPEN trades:
  - If `price >= targetPrice` or `price <= stopLossPrice`, sell entire position, close trade, credit balance.

[Image Placeholder: Sequence diagram – rule hit to order fill]

---

## 8. External Services and Integrations

### 8.1 Market Data (`backend/src/services/marketService.js`)
- Supports Alpha Vantage or Finnhub via `MARKET_API` + `MARKET_API_KEY`.
- Price cache (default 20s), rate limit spacing (~12s), cache bypass for automation/monitor.
- Stub prices returned if `MARKET_API_KEY` missing (dev‑friendly).

### 8.2 Broker (`backend/src/services/brokerService.js`)
- Paper mode default (`PAPER_MODE=true` unless explicitly false with valid creds).
- Real broker integration placeholder; falls back to paper fill to avoid unsafe execution.

---

## 9. Security and Auth
- JWT‑based authentication on protected endpoints.
- `auth` middleware guards routes like `/api/automation` and `/api/market/cache`.
- Server‑side environment validation (requires `MONGO_URI` or `MONGODB_URI`).

[Image Placeholder: Auth sequence diagram]

---

## 10. Configuration

Environment variables (examples):
- `PORT` – backend port (default 3000)
- `MONGO_URI` or `MONGODB_URI` – MongoDB connection string
- `MARKET_API` – `alpha` or `finnhub`
- `MARKET_API_KEY` – API key for market data
- `PAPER_MODE` – `true`/`false` (default true)

Frontend config:
- `frontend/src/config/api.ts` for `API_URL` and headers.

---

## 11. APIs (selected)

- Auth: `/api/auth/*`
- Trades: `/api` + endpoints in `tradeRoutes.js` (buy, list, sellNow, checkSell, priceHistory)
- Automation: `/api/automation` (CRUD) and `/api/automation/process`
- Market: `/api/market/cache` GET/DELETE (stats and clear)
- Debug: `/api/debug/*` (development only)

[Image Placeholder: API surface diagram]

---

## 12. Non‑Functional Requirements

- Reliability: graceful fallbacks for market data; paper fills if broker missing.
- Performance: cached pricing with short TTL; rate‑limited API calls; lightweight background loops.
- Observability: structured logging via `logger` with info/debug/warn/error.
- Maintainability: clear separation of controllers, services, models.
- Security: auth on protected routes; no live execution without explicit config.

---

## 13. UI/UX Overview

- Key pages: Home, Dashboard, Buy, Stocks, AutomationSettings, Login/Signup, Profile, NotFound.
- Components: modern UI components (shadcn‑style) and responsive layout.

[Image Placeholder: Screenshots – Dashboard]
[Image Placeholder: Screenshots – Automation Settings]

---

## 14. Scheduling Strategy

- Backend timers:
  - Rules engine: every 60s (`processRules`).
  - Monitor: every 5s (`startMonitor`).
- Optional: external schedulers (n8n/cron) hitting `/api/automation/process`.
- Future enhancement: honor `interval` per rule (per‑rule cadence) inside `processRules`.

---

## 15. Risks and Mitigations

- Market API limits/outages → cache, retries, stub fallback.
- Unintended live orders → default paper mode; guard rails and warnings.
- Data drift (price vs. fill) → use returned `avgPrice` for balance/trade records.
- Partial sells across multiple trades → FIFO loop with logs; careful rounding.

---

## 16. Testing Strategy

- Backend tests (`backend/src/tests/*.test.js` for arithmetic/PL)
- Suggested additions:
  - Unit: marketService caching, brokerService paper fills, automationController buy/sell paths.
  - Integration: rule creation → processRules → trade created/updated.
  - E2E: happy path user login → create rule → trigger processing → see trade.

---

## 17. Deployment

- Dockerfile in `backend/` for containerization.
- Env injection for DB and API keys.
- Recommended: process manager (PM2) or container orchestration; health endpoint `/api/health`.

[Image Placeholder: Deployment diagram]

---

## 18. Future Work

- Real broker integration (e.g., Alpaca) behind explicit config.
- Enforce per‑rule `interval` precisely.
- Portfolio analytics, PnL dashboards, and alerts.
- Multi‑symbol per user and rule chaining.

---

## 19. Appendix

- Repo map:
  - `backend/src/controllers/automationController.js` – rules engine
  - `backend/src/jobs/monitor.js` – target/stop monitor
  - `backend/src/services/marketService.js` – price service & cache
  - `backend/src/services/brokerService.js` – paper fills
  - `frontend/src/pages/AutomationSettings.tsx` – automation UI
- n8n workflows: `n8n/*.json` (optional schedulers)

[Image Placeholder: Glossary]

---

End of FS Report.
