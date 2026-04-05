const jwt = require('jsonwebtoken');

/**
 * Generates a JSON Web Token for authenticated users.
 * @param {Object} user - The user document from MongoDB
 * @returns {String} Signed JWT token
 */
const generateToken = (user) => {
  // Payload includes user ID and their role for access control
  const payload = {
    userId: user._id,
    role: user.role,
  };

  // Sign the token with a 1-day expiration
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });
};

module.exports = { generateToken };