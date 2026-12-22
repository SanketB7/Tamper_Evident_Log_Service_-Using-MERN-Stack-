// API Routes for Tamper-Evident Log Service
// Defines all REST endpoints for log management

const express = require('express');
const router = express.Router();
const logService = require('../services/logService');
const hashService = require('../services/hashService');
const { authenticateApiKey } = require('../middleware/authMiddleware');
const {
  validateCreateLogEntry,
  validateGetBySequence,
  validateWithJoi,
  createLogEntryJoiSchema
} = require('../middleware/validateMiddleware');

// GET /api/logs - Get all log entries (paginated)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    const entries = await LogEntry.find({})
      .sort({ sequence: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
    
    const total = await LogEntry.countDocuments({});
    
    res.json({
      entries,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/logs/latest - Get latest log entries
router.get('/latest', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const entries = await logService.getLatest(limit);
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/logs/count - Get total log entries count
router.get('/count', async (req, res) => {
  try {
    const count = await logService.getTotalCount();
    res.json({ totalEntries: count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/logs/verify - Verify full hash chain integrity
router.get('/verify', async (req, res) => {
  try {
    // Apply authentication middleware
    const result = await logService.verifyChainIntegrity();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/logs/status - Get chain status summary
router.get('/status', async (req, res) => {
  try {
    const status = await logService.getChainStatus();
    res.json(status);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/logs - Create a new log entry
// Requires API key authentication
// Validates input and creates entry with auto-generated sequence and hash
router.post(
  '/',
  authenticateApiKey, // API key authentication
  validateCreateLogEntry, // express-validator validation
  async (req, res) => {
    try {
      const { actor, action, payload } = req.body;
      
      // Create the log entry via the service
      const newEntry = await logService.createLogEntry({ actor, action, payload });
      
      res.status(201).json({
        message: 'Log entry created successfully',
        entry: newEntry
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// GET /api/logs/sequence/:sequence - Get entry by sequence number
router.get('/sequence/:sequence', validateGetBySequence, async (req, res) => {
  try {
    const entry = await logService.getBySequence(req.params.sequence);
    
    if (!entry) {
      return res.status(404).json({ error: `Log entry with sequence ${req.params.sequence} not found` });
    }
    
    res.json(entry);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;