const crypto = require('crypto');

const GENESIS_HASH = '0'.repeat(64);

// JSON with keys sorted at every level, so equal data always gives the same text
const stable = value => {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map(k => `${JSON.stringify(k)}:${stable(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
};

const generateEntryHash = e => crypto.createHash('sha256').update(stable([
  e.sequence, e.actor, e.action, e.payload, e.previousHash, new Date(e.createdAt).toISOString()
])).digest('hex');

const verifyChain = entries => {
  const errors = [];
  let previous = GENESIS_HASH;
  entries.forEach((entry, i) => {
    const add = error => errors.push({ entrySequence: entry.sequence, error });
    if (entry.sequence !== i + 1) add(`Sequence ${i + 1} expected, found ${entry.sequence}`);
    if (entry.previousHash !== previous) add(`Broken link at sequence ${entry.sequence}`);
    if (entry.entryHash !== generateEntryHash(entry)) add(`Hash mismatch at sequence ${entry.sequence}`);
    previous = entry.entryHash;
  });
  const valid = errors.length === 0;
  return { valid, message: valid ? 'Hash chain integrity verified' : 'Hash chain integrity failed', errors };
};

module.exports = { GENESIS_HASH, generateEntryHash, verifyChain };
