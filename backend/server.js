import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
// import dotenv from 'dotenv';
import { connectToDatabase } from './src/config/db.js';
import tradeRoutes from './src/routes/tradeRoutes.js';
import authRoutes from './src/routes/authRoutes.js';
import automationRoutes from './src/routes/automationRoutes.js';
import debugRoutes from './src/routes/debugRoutes.js';
import marketRoutes from './src/routes/marketRoutes.js';
import { logger } from './src/utils/logger.js';
import { startMonitor } from './src/jobs/monitor.js';
import { processRules } from './src/controllers/automationController.js';
dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', env: process.env.NODE_ENV || 'development' });
});

app.use('/api', tradeRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/automation', automationRoutes);
app.use('/api/market', marketRoutes);

// Debug routes for accessing database content (development only)
app.use('/api/debug', debugRoutes);

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    // Connect to MongoDB (support both MONGO_URI and MONGODB_URI)
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error('Missing MONGO_URI/MONGODB_URI environment variable');
    }
    await connectToDatabase(mongoUri);
    app.listen(PORT, () => {
      logger.info(`Backend listening on port ${PORT}`);
    });
    startMonitor({ intervalMs: 5000 });
    
    // Start processing automation rules periodically
    setInterval(processRules, 60000); // Check automation rules every minute
  } catch (err) {
    logger.error('Failed to start server', { error: err.message });
    // Ensure process exits on fatal startup error
    process.exit(1);
  }
}

// Only start if this file is run directly
if (process.env.JEST_WORKER_ID === undefined) {
  start();
}

export default app;

