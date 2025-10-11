// Script to clear trade history from the database
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Trade } from './src/models/Trade.js';
import { User } from './src/models/User.js';
import { logger } from './src/utils/logger.js';

dotenv.config();

const resetTradeHistory = async () => {
  try {
    // Connect to the database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ai_stock_agent', {
      autoIndex: true,
    });

    logger.info('Connected to MongoDB');

    // Remove all trades
    const deleteResult = await Trade.deleteMany({});
    logger.info(`Deleted ${deleteResult.deletedCount} trades from database`);

    // Optional: Reset all user balances to a starting amount
    // Uncomment if you want to reset user balances too
    /*
    const startingBalance = 10000; // Set your desired starting balance
    const updateResult = await User.updateMany(
      {}, 
      { $set: { balance: startingBalance } }
    );
    logger.info(`Reset balances for ${updateResult.modifiedCount} users to $${startingBalance}`);
    */

    logger.info('Trade history has been cleared successfully');
  } catch (error) {
    logger.error('Failed to clear trade history', { error: error.message });
  } finally {
    // Close the database connection
    await mongoose.connection.close();
    logger.info('Database connection closed');
  }
};

// Run the reset function
resetTradeHistory().catch(console.error);