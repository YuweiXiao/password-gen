const crypto = require('crypto');

/**
 * Character sets for password generation
 */
const CHARACTER_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  special: '!@#$%^&*()_+-=[]{}|;:,.<>?~'
};

/**
 * Ambiguous characters that can be excluded
 */
const AMBIGUOUS_CHARS = {
  '0': true,
  'O': true,
  '1': true,
  'l': true,
  'I': true
};

/**
 * Generate a cryptographically secure password
 * @param {Object} options - Password generation options
 * @param {number} options.length - Password length (8-128)
 * @param {boolean} options.uppercase - Include uppercase letters
 * @param {boolean} options.lowercase - Include lowercase letters
 * @param {boolean} options.numbers - Include numbers
 * @param {boolean} options.special - Include special characters
 * @param {boolean} options.excludeAmbiguous - Exclude ambiguous characters (0, O, 1, l, I)
 * @returns {string} Generated password
 * @throws {Error} If invalid options provided
 */
function generatePassword(options = {}) {
  const {
    length = 16,
    uppercase = true,
    lowercase = true,
    numbers = true,
    special = true,
    excludeAmbiguous = false
  } = options;

  if (length < 8 || length > 128) {
    throw new Error('Password length must be between 8 and 128 characters');
  }

  let charset = '';
  const selectedTypes = [];

  if (uppercase) {
    charset += CHARACTER_SETS.uppercase;
    selectedTypes.push('uppercase');
  }
  if (lowercase) {
    charset += CHARACTER_SETS.lowercase;
    selectedTypes.push('lowercase');
  }
  if (numbers) {
    charset += CHARACTER_SETS.numbers;
    selectedTypes.push('numbers');
  }
  if (special) {
    charset += CHARACTER_SETS.special;
    selectedTypes.push('special');
  }

  if (selectedTypes.length === 0) {
    throw new Error('At least one character type must be selected');
  }

  if (excludeAmbiguous) {
    charset = charset.split('').filter(char => !AMBIGUOUS_CHARS[char]).join('');
  }

  if (charset.length === 0) {
    throw new Error('No characters available after excluding ambiguous characters');
  }

  let password = '';
  const mandatoryChars = [];

  for (const type of selectedTypes) {
    let typeCharset = CHARACTER_SETS[type];
    if (excludeAmbiguous) {
      typeCharset = typeCharset.split('').filter(char => !AMBIGUOUS_CHARS[char]).join('');
    }
    if (typeCharset.length > 0) {
      const randomIndex = crypto.randomInt(0, typeCharset.length);
      mandatoryChars.push(typeCharset[randomIndex]);
    }
  }

  const remainingLength = length - mandatoryChars.length;
  for (let i = 0; i < remainingLength; i++) {
    const randomIndex = crypto.randomInt(0, charset.length);
    password += charset[randomIndex];
  }

  mandatoryChars.forEach(char => {
    const position = crypto.randomInt(0, password.length + 1);
    password = password.slice(0, position) + char + password.slice(position);
  });

  return password;
}

/**
 * Estimate password strength based on length and complexity
 * @param {string} password - Password to evaluate
 * @returns {string} Strength level: 'weak', 'medium', 'strong'
 */
function estimateStrength(password) {
  if (!password || password.length < 8) {
    return 'weak';
  }

  let score = 0;

  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;

  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  const varietyCount = [hasUppercase, hasLowercase, hasNumbers, hasSpecial].filter(Boolean).length;
  score += varietyCount;

  if (score >= 6) return 'strong';
  if (score >= 4) return 'medium';
  return 'weak';
}

module.exports = {
  generatePassword,
  estimateStrength,
  CHARACTER_SETS
};
