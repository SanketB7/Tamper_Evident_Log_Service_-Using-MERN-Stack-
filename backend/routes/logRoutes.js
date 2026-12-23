const router = require('express').Router();
const logs = require('../services/logService');
const { authenticateApiKey } = require('../middleware/authMiddleware');
const { validateCreateLogEntry, validateGetBySequence } = require('../middleware/validateMiddleware');

const toInt = (value, fallback) => Math.min(Math.max(parseInt(value, 10) || fallback, 1), 100);

// Express 5 passes errors from async handlers to the error middleware
router.get('/', async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = toInt(req.query.limit, 20);
  const [entries, total] = await Promise.all([logs.list(limit, (page - 1) * limit), logs.count()]);
  res.json({ entries, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});
router.get('/latest', async (req, res) => res.json(await logs.list(toInt(req.query.limit, 10))));
router.get('/count', async (req, res) => res.json({ totalEntries: await logs.count() }));
router.get('/verify', async (req, res) => res.json(await logs.verify()));
router.get('/status', async (req, res) => {
  const [totalEntries, latest, result] = await Promise.all([logs.count(), logs.list(1), logs.verify()]);
  res.json({ totalEntries, latestEntry: latest[0] || null, chainIntegrity: result.valid });
});
router.get('/sequence/:sequence', validateGetBySequence, async (req, res) => {
  const entry = await logs.getBySequence(Number(req.params.sequence));
  if (!entry) return res.status(404).json({ error: 'Entry not found' });
  res.json(entry);
});
router.post('/', authenticateApiKey, validateCreateLogEntry, async (req, res) => {
  res.status(201).json({ message: 'Log entry created', entry: await logs.append(req.body) });
});

module.exports = router;
