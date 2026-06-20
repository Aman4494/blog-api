const request = require('supertest');
const app = require('../src/app');

const userA = { name: 'Jane', email: 'jane@example.com', password: 'secret123' };
const userB = { name: 'Bob', email: 'bob@example.com', password: 'secret123' };

const registerAndLogin = async (user) => {
  const res = await request(app).post('/api/auth/register').send(user);
  return res.body.token;
};

describe('Comment endpoints', () => {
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

  describe('POST /api/posts/:postId/comments', () => {
    it('adds a comment when authenticated', async () => {
      const res = await request(app)
        .post(`/api/posts/${postId}/comments`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ text: 'Great post, thanks for sharing!' });

      expect(res.statusCode).toBe(201);
      expect(res.body.data.comment.text).toBe('Great post, thanks for sharing!');
    });

    it('rejects a comment with no token', async () => {
      const res = await request(app)
        .post(`/api/posts/${postId}/comments`)
        .send({ text: 'Anonymous comment' });

      expect(res.statusCode).toBe(401);
    });

    it('rejects an empty comment', async () => {
      const res = await request(app)
        .post(`/api/posts/${postId}/comments`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ text: '' });

      expect(res.statusCode).toBe(400);
    });

    it('returns 404 when commenting on a non-existent post', async () => {
      const fakeId = '665f1a2b3c4d5e6f7g8h9i0j'.replace(/[g-z]/g, '0');
      const res = await request(app)
        .post(`/api/posts/${fakeId}/comments`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ text: 'This post does not exist' });

      expect(res.statusCode).toBe(404);
    });
  });

  describe('GET /api/posts/:postId/comments', () => {
    it('lists comments for a post', async () => {
      await request(app)
        .post(`/api/posts/${postId}/comments`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ text: 'First comment' });

      const res = await request(app).get(`/api/posts/${postId}/comments`);

      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBe(1);
    });
  });

  describe('DELETE /api/comments/:id', () => {
    it('allows the author to delete their own comment', async () => {
      const createRes = await request(app)
        .post(`/api/posts/${postId}/comments`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ text: 'Delete me' });

      const commentId = createRes.body.data.comment._id;

      const res = await request(app)
        .delete(`/api/comments/${commentId}`)
        .set('Authorization', `Bearer ${tokenA}`);

      expect(res.statusCode).toBe(204);
    });

    it('blocks a different user from deleting the comment', async () => {
      const createRes = await request(app)
        .post(`/api/posts/${postId}/comments`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ text: 'Do not delete me' });

      const commentId = createRes.body.data.comment._id;
      const tokenB = await registerAndLogin(userB);

      const res = await request(app)
        .delete(`/api/comments/${commentId}`)
        .set('Authorization', `Bearer ${tokenB}`);

      expect(res.statusCode).toBe(403);
    });
  });
});
