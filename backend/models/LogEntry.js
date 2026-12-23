const mongoose = require('mongoose');

const field = (type, extra = {}) => ({ type, required: true, immutable: true, ...extra });

const schema = new mongoose.Schema({
  sequence: field(Number, { unique: true, min: 1 }),
  actor: field(String, { maxlength: 100 }),
  action: field(String, { maxlength: 200 }),
  payload: { type: mongoose.Schema.Types.Mixed, default: {}, immutable: true },
  previousHash: field(String),
  entryHash: field(String, { unique: true }),
  createdAt: field(Date)
}, { minimize: false, versionKey: false });

// Block changes made through Mongoose. Direct database edits are caught by verification.
const block = () => { throw new Error('Log entries are append-only'); };
schema.pre(/^(update|delete|replace|findOneAnd)/, block);
schema.pre('deleteOne', { document: true, query: false }, block);

module.exports = mongoose.model('LogEntry', schema);
