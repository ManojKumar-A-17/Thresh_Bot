# Backend - AI Stock Agent

Express + Mongoose service providing paper trading endpoints.

## Quick start

1) Copy env

```bash
cp .env.example .env
```

Fill `MONGO_URI`. Optional: set `MARKET_API` and `MARKET_API_KEY`.

2) Install and run

```bash
npm install
npm run dev
```

API runs at `http://localhost:${PORT||3000}`.

## Endpoints

- POST `/api/trades/buy`
- GET `/api/trades`
- GET `/api/trades/:id`
- POST `/api/trades/:id/sell`
- GET `/api/check-sell`
- GET `/api/market/history/:symbol`

## Paper vs real broker

`PAPER_MODE=true` simulates instant fills at current price. Set `PAPER_MODE=false` to integrate a real broker in `src/services/brokerService.js` (stub and commented example provided).

## Tests

```bash
npm test
```

## Lint/format

```bash
npm run lint
npm run format
```

## Docker

Example build/run:

```bash
docker build -t ai-stock-agent-backend .
docker run --env-file .env -p 3000:3000 ai-stock-agent-backend
```

