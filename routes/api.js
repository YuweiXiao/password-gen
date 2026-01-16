const express = require('express');
const router = express.Router();
const { generatePassword, estimateStrength } = require('../utils/password');

/**
 * GET /api/generate
 * Generate a password with specified options
 * Query params:
 *   length: number (8-128, default: 16)
 *   uppercase: boolean (default: true)
 *   lowercase: boolean (default: true)
 *   numbers: boolean (default: true)
 *   special: boolean (default: true)
 *   excludeAmbiguous: boolean (default: false)
 */
router.get('/generate', (req, res) => {
  try {
    const {
      length,
      uppercase,
      lowercase,
      numbers,
      special,
      excludeAmbiguous
    } = req.query;

    const options = {};

    if (length !== undefined) {
      const parsedLength = parseInt(length, 10);
      if (isNaN(parsedLength) || parsedLength < 8 || parsedLength > 128) {
        return res.status(400).json({
          error: 'Length must be a number between 8 and 128'
        });
      }
      options.length = parsedLength;
    }

    if (uppercase !== undefined) {
      options.uppercase = uppercase === 'true';
    }

    if (lowercase !== undefined) {
      options.lowercase = lowercase === 'true';
    }

    if (numbers !== undefined) {
      options.numbers = numbers === 'true';
    }

    if (special !== undefined) {
      options.special = special === 'true';
    }

    if (excludeAmbiguous !== undefined) {
      options.excludeAmbiguous = excludeAmbiguous === 'true';
    }

    const password = generatePassword(options);
    const strength = estimateStrength(password);

    res.json({
      password,
      strength,
      length: password.length,
      options
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

/**
 * GET /api/health
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
