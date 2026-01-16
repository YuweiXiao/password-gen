const { generatePassword, estimateStrength, CHARACTER_SETS } = require('../utils/password');

describe('Password Generation', () => {
  describe('generatePassword', () => {
    test('should generate password with default options', () => {
      const password = generatePassword();
      expect(password).toHaveLength(16);
    });

    test('should generate password with specified length', () => {
      const password = generatePassword({ length: 20 });
      expect(password).toHaveLength(20);
    });

    test('should generate password with only uppercase', () => {
      const password = generatePassword({
        length: 12,
        uppercase: true,
        lowercase: false,
        numbers: false,
        special: false
      });
      expect(password).toHaveLength(12);
      expect(password).toMatch(/^[A-Z]+$/);
    });

    test('should generate password with only lowercase', () => {
      const password = generatePassword({
        length: 12,
        uppercase: false,
        lowercase: true,
        numbers: false,
        special: false
      });
      expect(password).toHaveLength(12);
      expect(password).toMatch(/^[a-z]+$/);
    });

    test('should generate password with only numbers', () => {
      const password = generatePassword({
        length: 12,
        uppercase: false,
        lowercase: false,
        numbers: true,
        special: false
      });
      expect(password).toHaveLength(12);
      expect(password).toMatch(/^[0-9]+$/);
    });

    test('should generate password with only special characters', () => {
      const password = generatePassword({
        length: 12,
        uppercase: false,
        lowercase: false,
        numbers: false,
        special: true
      });
      expect(password).toHaveLength(12);
      expect(password).toMatch(/^[!@#$%^&*()_+\-=\[\]{}|;:,.<>?~]+$/);
    });

    test('should throw error for length < 8', () => {
      expect(() => generatePassword({ length: 7 })).toThrow(
        'Password length must be between 8 and 128 characters'
      );
    });

    test('should throw error for length > 128', () => {
      expect(() => generatePassword({ length: 129 })).toThrow(
        'Password length must be between 8 and 128 characters'
      );
    });

    test('should throw error when no character types selected', () => {
      expect(() => generatePassword({
        uppercase: false,
        lowercase: false,
        numbers: false,
        special: false
      })).toThrow('At least one character type must be selected');
    });

    test('should exclude ambiguous characters when requested', () => {
      const password = generatePassword({
        length: 50,
        uppercase: true,
        lowercase: true,
        numbers: true,
        special: false,
        excludeAmbiguous: true
      });

      expect(password).not.toMatch(/[0OlI1]/);
    });

    test('should include at least one character from each selected type', () => {
      const password = generatePassword({
        length: 20,
        uppercase: true,
        lowercase: true,
        numbers: true,
        special: true
      });

      expect(password).toMatch(/[A-Z]/);
      expect(password).toMatch(/[a-z]/);
      expect(password).toMatch(/[0-9]/);
      expect(password).toMatch(/[^A-Za-z0-9]/);
    });

    test('should generate unique passwords on multiple calls', () => {
      const passwords = new Set();
      for (let i = 0; i < 100; i++) {
        passwords.add(generatePassword({ length: 16 }));
      }
      expect(passwords.size).toBeGreaterThan(95);
    });
  });

  describe('estimateStrength', () => {
    test('should return weak for short password', () => {
      expect(estimateStrength('abc')).toBe('weak');
    });

    test('should return weak for password less than 8 chars', () => {
      expect(estimateStrength('Abc1!')).toBe('weak');
    });

    test('should return weak for simple 8-char password', () => {
      expect(estimateStrength('password')).toBe('weak');
    });

    test('should return medium for password with length and variety', () => {
      expect(estimateStrength('Password1')).toBe('medium');
    });

    test('should return strong for complex password', () => {
      expect(estimateStrength('MyStr0ng!P@ss')).toBe('strong');
    });

    test('should return strong for long password with variety', () => {
      expect(estimateStrength('MyVeryStrong!Password123')).toBe('strong');
    });

    test('should return weak for empty password', () => {
      expect(estimateStrength('')).toBe('weak');
    });

    test('should return weak for null password', () => {
      expect(estimateStrength(null)).toBe('weak');
    });
  });

  describe('CHARACTER_SETS', () => {
    test('should have all required character sets', () => {
      expect(CHARACTER_SETS).toHaveProperty('uppercase');
      expect(CHARACTER_SETS).toHaveProperty('lowercase');
      expect(CHARACTER_SETS).toHaveProperty('numbers');
      expect(CHARACTER_SETS).toHaveProperty('special');
    });

    test('uppercase should contain only A-Z', () => {
      expect(CHARACTER_SETS.uppercase).toMatch(/^[A-Z]+$/);
    });

    test('lowercase should contain only a-z', () => {
      expect(CHARACTER_SETS.lowercase).toMatch(/^[a-z]+$/);
    });

    test('numbers should contain only 0-9', () => {
      expect(CHARACTER_SETS.numbers).toMatch(/^[0-9]+$/);
    });
  });
});
