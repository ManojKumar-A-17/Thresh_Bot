import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';

export async function connectToDatabase(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGO_URI is required');
  }
  mongoose.set('strictQuery', false);
  await mongoose.connect(mongoUri, {
    autoIndex: true,
  });
  logger.info('Connected to MongoDB');
}

