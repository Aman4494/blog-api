const request = require('supertest');
const app = require('../src/app');

const userA = { name: 'Jane', email: 'jane@example.com', password: 'secret123' };
const userB = { name: 'Bob', email: 'bob@example.com', password: 'secret123' };

const registerAndLogin = async (user) => {
  const res = await request(app).post('/api/auth/register').send(user);
  return res.body.token;
};

describe('Post endpoints', () => {
  let tokenA;
  let postId;

  beforeEach(async () => {
    tokenA = await registerAndLogin(userA);

    const postRes = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'My First Post', content: 'Hello world, this is my first blog post!' });

    postId = postRes.body.data.post._id;
  });

  describe('POST /api/posts', () => {
    it('creates a post when authenticated', async () => {
      const res = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ title: 'Another Post', content: 'More than ten characters of content.' });

      expect(res.statusCode).toBe(201);
      expect(res.body.data.post.title).toBe('Another Post');
    });

    it('rejects post creation with no token', async () => {
      const res = await request(app)
        .post('/api/posts')
        .send({ title: 'No Auth', content: 'This should fail completely.' });

      expect(res.statusCode).toBe(401);
    });

    it('rejects post creation with content under 10 characters', async () => {
      const res = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ title: 'Too short', content: 'short' });

      expect(res.statusCode).toBe(400);
    });

    it('rejects post creation with a missing title', async () => {
      const res = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ content: 'Plenty of content here but no title at all.' });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /api/posts', () => {
    it('returns a paginated list of posts', async () => {
      const res = await request(app).get('/api/posts');

      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('success');
      expect(Array.isArray(res.body.data.posts)).toBe(true);
      expect(res.body.total).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/posts/:id', () => {
    it('returns a single post by id', async () => {
      const res = await request(app).get(`/api/posts/${postId}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.post._id).toBe(postId);
    });

    it('returns 404 for a non-existent (but valid-format) id', async () => {
      const fakeId = '665f1a2b3c4d5e6f7g8h9i0j'.replace(/[g-z]/g, '0');
      const res = await request(app).get(`/api/posts/${fakeId}`);
      expect(res.statusCode).toBe(404);
    });
  });

  describe('PUT /api/posts/:id', () => {
    it('allows the author to update their own post', async () => {
      const res = await request(app)
        .put(`/api/posts/${postId}`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ title: 'Updated Title', content: 'Updated content goes here, plenty long.' });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.post.title).toBe('Updated Title');
    });

    it('blocks a different user from updating the post', async () => {
      const tokenB = await registerAndLogin(userB);

      const res = await request(app)
        .put(`/api/posts/${postId}`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ title: 'Hijacked Title', content: 'This update should not be allowed at all.' });

      expect(res.statusCode).toBe(403);
    });
  });

  describe('DELETE /api/posts/:id', () => {
    it('blocks a different user from deleting the post', async () => {
      const tokenB = await registerAndLogin(userB);

      const res = await request(app)
        .delete(`/api/posts/${postId}`)
        .set('Authorization', `Bearer ${tokenB}`);

      expect(res.statusCode).toBe(403);
    });

    it('allows the author to delete their own post', async () => {
      const res = await request(app)
        .delete(`/api/posts/${postId}`)
        .set('Authorization', `Bearer ${tokenA}`);

      expect(res.statusCode).toBe(204);

      // Confirm it's actually gone
      const getRes = await request(app).get(`/api/posts/${postId}`);
      expect(getRes.statusCode).toBe(404);
    });
  });
});
