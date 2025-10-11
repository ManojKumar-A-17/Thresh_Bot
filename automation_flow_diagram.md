# AI Stock Agent - Automation Flow Diagram

## 🔄 Complete Automation System Flow

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           AI STOCK AGENT AUTOMATION SYSTEM                      │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   USER SETUP    │    │   SCHEDULERS    │    │  EXTERNAL APIs  │
│                 │    │                 │    │                 │
│ • Web Interface │    │ • Cron Jobs     │    │ • Alpha Vantage │
│ • API Calls     │    │ • n8n Workflows │    │ • Finnhub       │
│ • Rule Creation │    │ • Manual Triggers│   │ • Market Data   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              AUTOMATION ENGINE                                  │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│                           RULE PROCESSING LAYER                                │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                │
│  │  Auto-Buy Rules │  │ Auto-Sell Rules │  │  Trade Monitor  │                │
│  │                 │  │                 │  │                 │                │
│  │ • Price < $150  │  │ • Price > $200  │  │ • Target Price  │                │
│  │ • Invest $100   │  │ • Sell 50%      │  │ • Stop Loss     │                │
│  │ • Every 5 min   │  │ • Every 5 min   │  │ • Every 5 sec   │                │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           EXECUTION LAYER                                       │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                │
│  │  Buy Execution  │  │ Sell Execution  │  │ Order Placement │                │
│  │                 │  │                 │  │                 │                │
│  │ 1. Check Balance│  │ 1. Check Holdings│ │ • Paper Trading │                │
│  │ 2. Get Quantity │  │ 2. Calculate %  │  │ • Live Trading  │                │
│  │ 3. Place Order  │  │ 3. Place Order  │  │ • Broker API    │                │
│  │ 4. Update Balance│ │ 4. Update Balance│ │                 │                │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              DATABASE LAYER                                    │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                │
│  │  AutomationRule │  │     Trade       │  │      User       │                │
│  │                 │  │                 │  │                 │                │
│  │ • Rule Config   │  │ • Order History │  │ • Balance       │                │
│  │ • Last Checked  │  │ • P&L Tracking  │  │ • Holdings      │                │
│  │ • Last Triggered│  │ • Status Updates│  │ • Preferences   │                │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 🔄 Detailed Flow Processes

### 1. Auto-Buy Flow
```
User Sets Rule: "Buy $100 AAPL when price < $150"
         │
         ▼
┌─────────────────┐
│   Rule Created  │ ────► MongoDB (AutomationRule)
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Scheduler Runs  │ ────► Every 5 minutes (configurable)
│ (n8n/Cron)     │
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Fetch AAPL Price│ ────► Alpha Vantage API
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Price < $150?   │ ────► Decision Logic
└─────────────────┘
         │ YES
         ▼
┌─────────────────┐
│ Check Balance   │ ────► User.balance >= $100?
└─────────────────┘
         │ YES
         ▼
┌─────────────────┐
│ Calculate Qty   │ ────► quantity = $100 / current_price
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Place Buy Order │ ────► Broker Service (Paper/Live)
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Update Database │ ────► Trade record + User balance
└─────────────────┘
```

### 2. Auto-Sell Flow
```
User Sets Rule: "Sell 50% AAPL when price > $200"
         │
         ▼
┌─────────────────┐
│   Rule Created  │ ────► MongoDB (AutomationRule)
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Scheduler Runs  │ ────► Every 5 minutes (configurable)
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Fetch AAPL Price│ ────► Alpha Vantage API
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Price > $200?   │ ────► Decision Logic
└─────────────────┘
         │ YES
         ▼
┌─────────────────┐
│ Get Holdings    │ ────► Trade.find({symbol: 'AAPL', status: 'OPEN'})
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Calculate 50%   │ ────► quantity = total_holdings * 0.5
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Place Sell Order│ ────► Broker Service (Paper/Live)
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Update Database │ ────► Trade status + User balance + proceeds
└─────────────────┘
```

### 3. Trade Monitoring Flow
```
Background Monitor (Every 5 seconds)
         │
         ▼
┌─────────────────┐
│ Get Open Trades │ ────► Trade.find({status: 'OPEN'})
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ For Each Trade  │ ────► Loop through all open positions
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Fetch Price     │ ────► Market API
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Check Conditions│ ────► price >= targetPrice OR price <= stopLossPrice
└─────────────────┘
         │ YES
         ▼
┌─────────────────┐
│ Execute Sell    │ ────► placeOrder({side: 'sell', ...})
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Close Trade     │ ────► Update status to 'CLOSED' + reason
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Update Balance  │ ────► User.balance += proceeds
└─────────────────┘
```

## 🎯 Integration Points

### n8n Workflow Integration
```
n8n Scheduler ────► HTTP POST ────► /api/automation/process
                                    │
                                    ▼
                              processRules()
                                    │
                                    ▼
                              Check all rules
                                    │
                                    ▼
                              Execute matching rules
```

### External API Integration
```
Market Data APIs:
├── Alpha Vantage (Primary)
│   └── GLOBAL_QUOTE endpoint
└── Finnhub (Alternative)
    └── Quote endpoint

Broker APIs (Future):
├── Alpaca
├── Interactive Brokers
└── TD Ameritrade
```

## 🔧 Configuration Options

### Environment Variables
```
# Market Data
MARKET_API=alpha|finnhub
MARKET_API_KEY=your_key

# Trading Mode
PAPER_MODE=true|false

# Broker Integration (Future)
BROKER_API_KEY=your_key
BROKER_API_SECRET=your_secret
```

### Rule Configuration
```
AutomationRule Schema:
├── userId: ObjectId
├── symbol: String (e.g., "AAPL")
├── type: "buy"|"sell"
├── threshold: Number (price trigger)
├── amount: Number ($ for buy, % for sell)
├── interval: Number (minutes)
├── enabled: Boolean
├── lastChecked: Date
└── lastTriggered: Date
```

## 📊 Monitoring & Logging

### Logging Points
```
1. Rule Creation/Updates
2. Price Fetching
3. Condition Evaluation
4. Order Execution
5. Database Updates
6. Error Handling
```

### Monitoring Metrics
```
- Active Rules Count
- Execution Frequency
- Success/Failure Rates
- API Response Times
- Balance Changes
- P&L Tracking
```
