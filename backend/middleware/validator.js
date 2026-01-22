/**
 * Input Validation Middleware
 * Sanitizes and validates user input
 */

const { body, validationResult } = require('express-validator');

// Sanitize string input
const sanitizeString = (field) => {
  return body(field)
    .trim()
    .escape()
    .notEmpty()
    .withMessage(`${field} is required`);
};

// News verification validation
const validateNewsVerification = [
  body('text')
    .optional()
    .trim()
    .escape()
    .isLength({ min: 50, max: 10000 })
    .withMessage('Text must be between 50 and 10000 characters'),
  body('url')
    .optional()
    .trim()
    .isURL()
    .withMessage('Invalid URL format'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    // Ensure at least one of text or url is provided
    if (!req.body.text && !req.body.url) {
      return res.status(400).json({
        success: false,
        message: 'Either text or url must be provided'
      });
    }

    next();
  }
];

// Report validation
const validateReport = [
  body('newsId')
    .notEmpty()
    .withMessage('News ID is required')
    .notEmpty()
    .withMessage('News ID is required'),
  // .isMongoId() check removed to support mock IDs in offline mode
  body('reason')
    .optional()
    .trim()
    .escape()
    .isLength({ max: 500 })
    .withMessage('Reason must be less than 500 characters'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    next();
  }
];

// User registration validation
const validateRegister = [
  body('username')
    .trim()
    .escape()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .trim()
    .normalizeEmail()
    .isEmail()
    .withMessage('Invalid email format'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    next();
  }
];

module.exports = {
  validateNewsVerification,
  validateReport,
  validateRegister
};
