const jwt = require('jsonwebtoken');

/**
 * Signs a JWT containing the user's id.
 * The token is later verified in the auth middleware to
 * identify which user is making a request.
 */
const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = signToken;
