// API Key Authentication Middleware
// Provides API key-based authentication for the tamper-evident log service
// 
// Authentication flow:
// 1. Client sends API key in Authorization header: Api-Key: <key>
// 2. Middleware validates the key against stored keys in .env
// 3. If valid, attaches user info to request and calls next()
// 4. If invalid, returns 401 Unauthorized

const jwt = require('jsonwebtoken');

// Default API key - should be set via .env API_KEY variable
// Format: Generate a 32-character hex string or use your own secret
const defaultApiKey = 'tamper-evident-api-key-2024';

// Get API key from environment, fallback to default for development
const API_KEY = process.env.API_KEY || defaultApiKey;

// Middleware to authenticate API key
const authenticateApiKey = (req, res, next) => {
  try {
    // Check for Authorization header
    const authHeader = req.headers['authorization'];
    
    if (!authHeader) {
      return res.status(401).json({
        error: 'Access denied. No API key provided.',
        code: 'MISSING_API_KEY'
      });
    }
    
    // Support two auth formats:
    // 1. Bearer token: Authorization: Bearer <key>
    // 2. Direct API key: Api-Key: <key>
    let apiKey;
    
    if (authHeader.startsWith('Bearer ')) {
      apiKey = authHeader.substring('Bearer '.length);
    } else if (authHeader.startsWith('Api-Key:') || authHeader.startsWith('api-key:')) {
      apiKey = authHeader.substring(authHeader.indexOf(':') + 1).trim();
    } else {
      // Try as direct Api-Key header without prefix
      apiKey = authHeader;
    }
    
    // Validate the API key
    if (apiKey !== API_KEY) {
      return res.status(401).json({
        error: 'Invalid API key.',
        code: 'INVALID_API_KEY'
      });
    }
    
    // API key is valid - attach user info to request
    req.user = {
      id: 'api-key-auth',
      role: 'client'
    };
    
    next();
  } catch (error) {
    console.error('API key authentication error:', error.message);
    res.status(500).json({
      error: 'Authentication service error',
      code: 'AUTH_ERROR'
    });
  }
};

/**
 * Optional: Generate a new API key
 * @returns {string} New API key
 */
const generateApiKey = () => {
  return require('crypto').randomBytes(32).toString('hex');
};

module.exports = {
  authenticateApiKey,
  generateApiKey,
  API_KEY
};