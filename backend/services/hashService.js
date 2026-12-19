// SHA-256 Hash Chain Service
// Provides canonical hashing for tamper-evident log entries
// 
// Canonical format for hashing:
//   sequence|actor|action|payload|previousHash
//
// Each entry's entryHash = SHA-256(canonicalString)
// The chain is maintained by using entryHash as previousHash for the next entry

const crypto = require('crypto');

/**
 * Generate the canonical string for hashing a log entry
 * Format: sequence|actor|action|payload|previousHash
 * @param {Object} entry - The log entry object
 * @returns {string} Canonical string ready for hashing
 */
const canonicalizeEntry = (entry) => {
  // Stringify payload consistently - sort keys for deterministic output
  const payloadStr = JSON.stringify(entry.payload, Object.keys(entry.payload).sort());
  
  // Create canonical string: sequence|actor|action|payload|previousHash
  return `${entry.sequence}|${entry.actor}|${entry.action}|${payloadStr}|${entry.previousHash}`;
};

/**
 * Generate entryHash for a log entry using SHA-256
 * @param {Object} entry - The log entry object (must have all fields populated)
 * @returns {string} SHA-256 hash hex string
 */
const generateEntryHash = (entry) => {
  const canonical = canonicalizeEntry(entry);
  return crypto.createHash('sha256').update(canonical).digest('hex');
};

/**
 * Verify a single entry's hash against its contents
 * @param {Object} entry - The log entry to verify
 * @returns {boolean} True if hash is valid
 */
const verifyEntryHash = (entry) => {
  const expectedHash = generateEntryHash(entry);
  return entry.entryHash === expectedHash;
};

/**
 * Verify the full hash chain integrity
 * @param {Array} entries - Array of log entries sorted by sequence
 * @returns {Object} Verification result with valid flag and messages
 */
const verifyChainIntegrity = async (entries) => {
  if (!entries || entries.length === 0) {
    return { valid: true, message: 'No entries to verify', errors: [] };
  }
  
  const errors = [];
  let expectedPreviousHash = '0'.repeat(64); // Genesis block hash
  
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    
    // Check previousHash matches expected
    if (entry.previousHash !== expectedPreviousHash) {
      errors.push({
        entrySequence: entry.sequence,
        error: `Expected previousHash '${expectedPreviousHash}', got '${entry.previousHash}'`
      });
    }
    
    // Check entryHash matches computed hash
    const isValid = verifyEntryHash(entry);
    if (!isValid) {
      errors.push({
        entrySequence: entry.sequence,
        error: `Hash mismatch: expected hash does not match entryHash`
      });
    }
    
    // Update expected previousHash for next entry
    expectedPreviousHash = entry.entryHash;
  }
  
  const valid = errors.length === 0;
  
  return {
    valid,
    message: valid ? 'Hash chain integrity verified' : 'Hash chain integrity failed',
    errors
  };
};

/**
 * Create a new log entry with auto-generated entryHash
 * This is the complete flow for append-only log creation
 * @param {Object} entryData - The entry data without entryHash
 * @returns {Object} The entry with generated entryHash
 */
const createEntry = async (entryData) => {
  // Create a temporary entry just to generate the hash
  const tempEntry = {
    sequence: entryData.sequence,
    actor: entryData.actor,
    action: entryData.action,
    payload: entryData.payload,
    previousHash: entryData.previousHash || '0'.repeat(64),
    entryHash: '' // Will be generated
  };
  
  tempEntry.entryHash = generateEntryHash(tempEntry);
  return tempEntry;
};

module.exports = {
  canonicalizeEntry,
  generateEntryHash,
  verifyEntryHash,
  verifyChainIntegrity,
  createEntry
};