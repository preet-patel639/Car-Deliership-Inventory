import request from 'supertest';
import { createApp } from '../app';

const app = createApp();

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('registers a new user and returns a token', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: 'jane@example.com',
        password: 'password123'
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('jane@example.com');
      expect(res.body.user.role).toBe('USER');
      // Password must never be returned to the client
      expect(res.body.user.password).toBeUndefined();
    });

    it('rejects registration with an invalid email', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: 'not-an-email',
        password: 'password123'
      });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Validation failed');
    });

    it('rejects a duplicate email registration', async () => {
      await request(app).post('/api/auth/register').send({
        email: 'dup@example.com',
        password: 'password123'
      });

      const res = await request(app).post('/api/auth/register').send({
        email: 'dup@example.com',
        password: 'anotherpassword'
      });

      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/already exists/i);
    });
  });

  describe('POST /api/auth/login', () => {
    it('logs in a registered user with correct credentials', async () => {
      await request(app).post('/api/auth/register').send({
        email: 'login@example.com',
        password: 'securepass'
      });

      const res = await request(app).post('/api/auth/login').send({
        email: 'login@example.com',
        password: 'securepass'
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
    });

    it('rejects login with an incorrect password', async () => {
      await request(app).post('/api/auth/register').send({
        email: 'login2@example.com',
        password: 'securepass'
      });

      const res = await request(app).post('/api/auth/login').send({
        email: 'login2@example.com',
        password: 'wrongpass'
      });

      expect(res.status).toBe(401);
    });

    it('rejects login for a non-existent user', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'whatever'
      });

      expect(res.status).toBe(401);
    });
  });
});
