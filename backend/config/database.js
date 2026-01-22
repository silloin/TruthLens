/**
 * MongoDB Database Connection
 * Handles connection to MongoDB Atlas with retry logic
 */

const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async (retries = 5, delay = 5000) => {
  // Initialize dbConnected flag
  global.dbConnected = false;

  if (process.env.OFFLINE_MODE === 'true') {
    logger.warn('Running in OFFLINE MODE. Database connection skipped.');
    logger.warn('Data will be stored in-memory and will not persist.');
    return;
  }

  for (let i = 0; i < retries; i++) {
    try {
      const conn = await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      logger.info(`MongoDB Connected: ${conn.connection.host}`);
      global.dbConnected = true;
      return;

      // Handle connection events
      mongoose.connection.on('error', (err) => {
        logger.error('MongoDB connection error:', err);
        global.dbConnected = false;
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected');
        global.dbConnected = false;
      });

      mongoose.connection.on('reconnected', () => {
        logger.info('MongoDB reconnected');
        global.dbConnected = true;
      });

      // Graceful shutdown
      process.on('SIGINT', async () => {
        await mongoose.connection.close();
        logger.info('MongoDB connection closed through app termination');
        process.exit(0);
      });

      return;
    } catch (error) {
      logger.warn(`MongoDB connection attempt ${i + 1}/${retries} failed:`, error.message);

      if (i < retries - 1) {
        const waitTime = delay * Math.pow(2, i); // Exponential backoff
        logger.info(`Retrying in ${waitTime}ms...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      } else {
        logger.error('MongoDB connection failed after all retries:', error);
        logger.warn('Running in OFFLINE MODE. Database features will be simulated.');
        logger.warn('AI features and caching will still work, but data will not persist.');
        global.dbConnected = false;
      }
    }
  }
};

module.exports = connectDB;
