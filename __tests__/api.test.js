const request = require('supertest');
const app = require('../server');

describe('API Endpoints', () => {
  describe('GET /api/health', () => {
    test('should return health status', async () => {
      const response = await request(app).get('/api/health');
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('GET /api/generate', () => {
    test('should generate password with default options', async () => {
      const response = await request(app).get('/api/generate');
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('password');
      expect(response.body).toHaveProperty('strength');
      expect(response.body).toHaveProperty('length');
      expect(response.body.password).toHaveLength(16);
    });

    test('should generate password with custom length', async () => {
      const response = await request(app).get('/api/generate?length=24');
      expect(response.status).toBe(200);
      expect(response.body.password).toHaveLength(24);
    });

    test('should generate password with only uppercase', async () => {
      const response = await request(app).get(
        '/api/generate?uppercase=true&lowercase=false&numbers=false&special=false'
      );
      expect(response.status).toBe(200);
      expect(response.body.password).toMatch(/^[A-Z]+$/);
    });

    test('should generate password with only lowercase', async () => {
      const response = await request(app).get(
        '/api/generate?uppercase=false&lowercase=true&numbers=false&special=false'
      );
      expect(response.status).toBe(200);
      expect(response.body.password).toMatch(/^[a-z]+$/);
    });

    test('should generate password with only numbers', async () => {
      const response = await request(app).get(
        '/api/generate?uppercase=false&lowercase=false&numbers=true&special=false'
      );
      expect(response.status).toBe(200);
      expect(response.body.password).toMatch(/^[0-9]+$/);
    });

    test('should generate password excluding ambiguous characters', async () => {
      const response = await request(app).get(
        '/api/generate?excludeAmbiguous=true'
      );
      expect(response.status).toBe(200);
      expect(response.body.password).not.toMatch(/[0OlI1]/);
    });

    test('should return error for invalid length', async () => {
      const response = await request(app).get('/api/generate?length=7');
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return error for invalid length (too large)', async () => {
      const response = await request(app).get('/api/generate?length=129');
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return error for non-numeric length', async () => {
      const response = await request(app).get('/api/generate?length=abc');
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return error when all character types disabled', async () => {
      const response = await request(app).get(
        '/api/generate?uppercase=false&lowercase=false&numbers=false&special=false'
      );
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return strength level in response', async () => {
      const response = await request(app).get('/api/generate');
      expect(response.status).toBe(200);
      expect(response.body.strength).toMatch(/^(weak|medium|strong)$/);
    });

    test('should return options in response', async () => {
      const response = await request(app).get(
        '/api/generate?length=20&uppercase=true&excludeAmbiguous=true'
      );
      expect(response.status).toBe(200);
      expect(response.body.options).toHaveProperty('length', 20);
      expect(response.body.options).toHaveProperty('uppercase', true);
      expect(response.body.options).toHaveProperty('excludeAmbiguous', true);
    });

    test('should handle multiple boolean parameters', async () => {
      const response = await request(app).get(
        '/api/generate?uppercase=false&lowercase=false&numbers=true&special=true&length=15'
      );
      expect(response.status).toBe(200);
      expect(response.body.password).toHaveLength(15);
    });
  });
});
