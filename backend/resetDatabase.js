// Interactive script to reset various parts of the database
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import readline from 'readline';
import { Trade } from './src/models/Trade.js';
import { User } from './src/models/User.js';
import { AutomationRule } from './src/models/AutomationRule.js';
import { logger } from './src/utils/logger.js';

dotenv.config();

// Create interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Function to ask user a question and get response
const askQuestion = (query) => new Promise((resolve) => rl.question(query, resolve));

const resetDatabase = async () => {
  try {
    // Connect to the database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ai_stock_agent', {
      autoIndex: true,
    });

    logger.info('Connected to MongoDB');
    
    console.log('\n=== AI Stock Agent Database Reset Tool ===\n');
    
    // Ask what to reset
    const resetTrades = await askQuestion('Reset trade history? (yes/no): ');
    const resetBalances = await askQuestion('Reset user balances? (yes/no): ');
    const resetAutomation = await askQuestion('Reset automation rules? (yes/no): ');
    
    if (resetTrades.toLowerCase() === 'yes') {
      const deleteResult = await Trade.deleteMany({});
      logger.info(`Deleted ${deleteResult.deletedCount} trades from database`);
    }
    
    if (resetBalances.toLowerCase() === 'yes') {
      const startingBalance = parseFloat(await askQuestion('Set starting balance for all users ($): '));
      if (!isNaN(startingBalance)) {
        const updateResult = await User.updateMany(
          {}, 
          { $set: { balance: startingBalance } }
        );
        logger.info(`Reset balances for ${updateResult.modifiedCount} users to $${startingBalance}`);
      } else {
        logger.warn('Invalid balance amount provided, skipping balance reset');
      }
    }
    
    if (resetAutomation.toLowerCase() === 'yes') {
      const deleteResult = await AutomationRule.deleteMany({});
      logger.info(`Deleted ${deleteResult.deletedCount} automation rules from database`);
    }
    
    logger.info('Database reset completed according to your selections');
  } catch (error) {
    logger.error('Failed to reset database', { error: error.message });
  } finally {
    // Close the readline interface
    rl.close();
    
    // Close the database connection
    await mongoose.connection.close();
    logger.info('Database connection closed');
  }
};

// Run the reset function
resetDatabase().catch(console.error);