const request = require('supertest');
const app = require('../src/app');

const sampleUser = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  password: 'secret123',
};

describe('Auth endpoints', () => {
  describe('POST /api/auth/register', () => {
    it('registers a new user and returns a token', async () => {
      const res = await request(app).post('/api/auth/register').send(sampleUser);

      expect(res.statusCode).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.token).toBeDefined();
      expect(res.body.data.user.email).toBe(sampleUser.email);
      // password must never be returned
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('rejects duplicate email registration', async () => {
      await request(app).post('/api/auth/register').send(sampleUser);
      const res = await request(app).post('/api/auth/register').send(sampleUser);

      expect(res.statusCode).toBe(409);
      expect(res.body.status).toBe('error');
    });

    it('rejects registration with missing fields', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'incomplete@example.com' });

      expect(res.statusCode).toBe(400);
      expect(res.body.status).toBe('error');
    });

    it('rejects a password shorter than 6 characters', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...sampleUser, email: 'short@example.com', password: '123' });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send(sampleUser);
    });

    it('logs in with correct credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: sampleUser.email, password: sampleUser.password });

      expect(res.statusCode).toBe(200);
      expect(res.body.token).toBeDefined();
    });

    it('rejects an incorrect password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: sampleUser.email, password: 'wrongpassword' });

      expect(res.statusCode).toBe(401);
    });

    it('rejects a non-existent email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: 'secret123' });

      expect(res.statusCode).toBe(401);
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns the current user profile when authenticated', async () => {
      const registerRes = await request(app).post('/api/auth/register').send(sampleUser);
      const token = registerRes.body.token;

      const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.user.email).toBe(sampleUser.email);
    });

    it('rejects requests with no token', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.statusCode).toBe(401);
    });

    it('rejects requests with an invalid token', async () => {
      const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-real-token');
      expect(res.statusCode).toBe(401);
    });
  });
});
