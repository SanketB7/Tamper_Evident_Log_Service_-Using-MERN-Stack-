// Request Validation Middleware
// Uses express-validator and Joi for input validation and sanitization
// Applied to routes before controller logic

const { body, param, validationResult } = require('express-validator');
const Joi = require('joi');

// Helper function to run express-validator results and return errors
const runValidation = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({
      errors: result.array().map(err => ({
        message: err.msg,
        param: err.param
      }))
    });
  }
  next();
};

// Validation rules for creating a log entry
const validateCreateLogEntry = [
  // body('field').... - express-validator chaining
  body('actor')
    .trim()
    .notEmpty()
    .withMessage('Actor is required')
    .isLength({ max: 100 })
    .withMessage('Actor must not exceed 100 characters')
    .escape(),
    
  body('action')
    .trim()
    .notEmpty()
    .withMessage('Action is required')
    .isLength({ max: 200 })
    .withMessage('Action must not exceed 200 characters')
    .escape(),
    
  body('payload')
    .optional({ nullable: true })
    .isObject({ min: 0, max: 10 })
    .withMessage('Payload must be a valid object with max 10 keys')
    .custom((value, { req }) => {
      // Payload keys must be alphanumeric or underscore
      if (value && Object.keys(value).some(key => !/^[a-zA-Z0-9_]+$/.test(key))) {
        throw new Error('Payload keys must be alphanumeric or underscore');
      }
      return true;
    }),
    
  (req, res, next) => runValidation(req, res, next)]
;

// Validation rules for getting entry by sequence
const validateGetBySequence = [
  param('sequence')
    .isInt({ min: 1 })
    .withMessage('Sequence must be a positive integer')
    .trim()
    .escape(),
    
  (req, res, next) => runValidation(req, res, next)]
 ];

// Validation rules for updating entry status (if ever allowed)
const validateUpdateEntry = [
  param('sequence')
    .isInt({ min: 1 })
    .withMessage('Sequence must be a positive integer')
    .trim()
    .escape(),
    
  body('status')
    .optional()
    .isIn(['active', 'archived'])
    .withMessage('Status must be either active or archived'),
    
  (req, res, next) => runValidation(req, res, next)]
];

// Joi-based validation for complex scenarios
const validateWithJoi = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: true });
  
  if (error) {
    const messages = error.details.map(d => d.message);
    return res.status(400).json({ errors: messages });
  }
  
  next();
};

// Joi schemas for log entry creation
const createLogEntryJoiSchema = Joi.object({
  actor: Joi.string().max(100).required().label('Actor'),
  action: Joi.string().required().label('Action'),
  payload: Joi.object().optional().label('Payload')
});

module.exports = {
  validateCreateLogEntry,
  validateGetBySequence,
  validateUpdateEntry,
  validateWithJoi,
  createLogEntryJoiSchema,
  runValidation
};