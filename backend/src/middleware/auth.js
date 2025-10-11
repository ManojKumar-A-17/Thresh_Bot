import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { logger } from '../utils/logger.js';

// Middleware to protect routes
export const auth = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: 'Not authorized, no token' });
    }
    
    // Extract token
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ success: false, error: 'Not authorized, invalid token format' });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'defaultsecretkey');
      
      // Add user to request
      req.user = {
        id: decoded.id,
        email: decoded.email
      };
      
      next();
    } catch (error) {
      logger.error('Auth middleware token verification failed', { error: error.message });
      return res.status(401).json({ success: false, error: 'Not authorized, token failed' });
    }
  } catch (error) {
    logger.error('Auth middleware error', { error: error.message });
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};
