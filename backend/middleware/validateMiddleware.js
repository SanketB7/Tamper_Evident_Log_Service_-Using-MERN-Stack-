const { body, param, validationResult } = require('express-validator');

const check = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  res.status(400).json({ error: result.array().map(e => e.msg).join(', ') });
};

const text = (field, max) =>
  body(field).isString().bail().trim().isLength({ min: 1, max })
    .withMessage(`${field} is required (max ${max} characters)`);

const validateCreateLogEntry = [
  text('actor', 100),
  text('action', 200),
  body('payload').optional()
    .custom(v => v !== null && typeof v === 'object' && !Array.isArray(v))
    .withMessage('payload must be a JSON object'),
  check
];

const validateGetBySequence = [
  param('sequence').isInt({ min: 1 }).withMessage('sequence must be a positive integer'),
  check
];

module.exports = { validateCreateLogEntry, validateGetBySequence };
