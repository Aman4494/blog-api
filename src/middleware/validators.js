const { body, validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

/**
 * Runs after a validator chain and forwards any validation
 * failures to the global error handler as a 400 AppError.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => `${e.path}: ${e.msg}`);
    return next(new AppError(`Validation failed - ${messages.join(', ')}`, 400));
  }
  next();
};

// ---- Reusable validator chains ----

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginValidation = [
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const postValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 120 }),
  body('content').trim().isLength({ min: 10 }).withMessage('Content must be at least 10 characters'),
  body('tags').optional().isArray().withMessage('Tags must be an array of strings'),
];

const commentValidation = [
  body('text').trim().notEmpty().withMessage('Comment text is required').isLength({ max: 1000 }),
];

module.exports = {
  validate,
  registerValidation,
  loginValidation,
  postValidation,
  commentValidation,
};
