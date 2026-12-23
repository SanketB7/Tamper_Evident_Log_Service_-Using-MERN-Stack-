const LogEntry = require('../models/LogEntry');
const { GENESIS_HASH, generateEntryHash, verifyChain } = require('./hashService');

const append = async ({ actor, action, payload = {} }) => {
  // The unique index on sequence rejects a concurrent duplicate, so retry
  for (let attempt = 0; attempt < 20; attempt++) {
    const last = await LogEntry.findOne().sort({ sequence: -1 }).lean();
    const entry = {
      sequence: last ? last.sequence + 1 : 1,
      actor, action, payload,
      previousHash: last ? last.entryHash : GENESIS_HASH,
      createdAt: new Date()
    };
    entry.entryHash = generateEntryHash(entry);
    try {
      return await LogEntry.create(entry);
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
  }
  throw new Error('Could not append entry, please retry');
};

const list = (limit, skip = 0) => LogEntry.find().sort({ sequence: -1 }).skip(skip).limit(limit).lean();
const count = () => LogEntry.countDocuments();
const getBySequence = sequence => LogEntry.findOne({ sequence }).lean();
const verify = async () => verifyChain(await LogEntry.find().sort({ sequence: 1 }).lean());

module.exports = { append, list, count, getBySequence, verify };
