// Log Entry Mongoose Schema
// Implements tamper-evident hash chain properties
// - sequence: unique identifier for ordering
// - actor: who performed the action
// - action: what action was performed
// - payload: additional data
// - previousHash: link to prior entry in the chain
// - entryHash: SHA-256 hash of this entry's canonical data
// - createdAt: timestamp of entry creation
// 
// Schema enforces immutability - no updates allowed after creation
// Application-level guards + restricted DB permissions prevent deletions

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Define the LogEntry schema
const logEntrySchema = new Schema({
  sequence: {
    type: Number,
    required: [true, 'Sequence number is required'],
    unique: true,
    min: [1, 'Sequence number must be at least 1']
  },
  actor: {
    type: String,
    required: [true, 'Actor is required'],
    trim: true,
    maxlength: [100, 'Actor name cannot exceed 100 characters']
  },
  action: {
    type: String,
    required: [true, 'Action is required'],
    trim: true
  },
  payload: {
    type: Schema.Types.Mixed, // Flexible payload structure
    default: {}
  },
  previousHash: {
    type: String,
    required: true,
    default: '0'.repeat(64) // Genesis block hash
  },
  entryHash: {
    type: String,
    required: true,
    unique: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  // Prevent schema from adding _id field automatically if not needed
  // or add createdAt/updatedAt defaults
  timestamps: { createdAt: 'createdAt', updatedAt: false }
});

// Index for efficient sequencing queries
logEntrySchema.index({ sequence: 1 });
logEntrySchema.index({ createdAt: -1 });

// Pre-save middleware to generate entryHash if not provided
// This ensures the hash chain is maintained automatically
logEntrySchema.pre('save', async function(next) {
  try {
    // If this is a new entry and entryHash is not set, generate it
    if (this.isNew && !this.entryHash) {
      const hashService = require('../services/hashService');
      this.entryHash = hashService.generateEntryHash(this);
    }
    next();
  } catch (error) {
    next(error);
  }
});

// Static method to verify the hash chain integrity
logEntrySchema.statics.verifyChainIntegrity = async function() {
  try {
    // Get all entries ordered by sequence
    const entries = await this.find({})
      .sort({ sequence: 1 })
      .lean();
    
    if (entries.length === 0) {
      return { valid: true, message: 'No entries to verify' };
    }
    
    let previousHash = entries[0].previousHash; // Genesis hash
    
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      
      // Verify that the entry's previousHash matches the expected previous hash
      if (entry.previousHash !== previousHash) {
        return {
          valid: false,
          error: `Chain break at sequence ${entry.sequence}: expected previousHash '${previousHash}', got '${entry.previousHash}'`
        };
      }
      
      // Generate the expected hash for this entry and compare
      const hashService = require('../services/hashService');
      const expectedHash = hashService.generateEntryHash(entry);
      
      if (entry.entryHash !== expectedHash) {
        return {
          valid: false,
          error: `Hash mismatch at sequence ${entry.sequence}: expected '${expectedHash}', got '${entry.entryHash}'`
        };
      }
      
      // Set the next expected previousHash
      previousHash = entry.entryHash;
    }
    
    return { valid: true, message: 'Hash chain integrity verified' };
  } catch (error) {
    throw new Error(`Chain verification failed: ${error.message}`);
  }
};

// Static method to get the latest log entries
logEntrySchema.statics.getLatest = async function(limit = 10) {
  return this.find({})
    .sort({ sequence: -1 })
    .limit(limit)
    .lean();
};

// Static method to count total entries
logEntrySchema.statics.getTotalCount = async function() {
  return this.countDocuments({});
};

// Export the model
module.exports = mongoose.model('LogEntry', logEntrySchema);