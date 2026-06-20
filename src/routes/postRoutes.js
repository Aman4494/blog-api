const express = require('express');
const {
  getAllPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
} = require('../controllers/postController');
const {
  getCommentsForPost,
  createComment,
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const {
  validate,
  postValidation,
  commentValidation,
} = require('../middleware/validators');

const router = express.Router();

/**
 * @openapi
 * /posts:
 *   get:
 *     summary: Get all published posts
 *     tags: [Posts]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: tag
 *         schema: { type: string }
 *         description: Filter posts by tag
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Full-text search on title/content
 *     responses:
 *       200:
 *         description: A paginated list of posts
 *   post:
 *     summary: Create a new post
 *     tags: [Posts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, content]
 *             properties:
 *               title: { type: string, example: My First Post }
 *               content: { type: string, example: Hello world, this is my first blog post! }
 *               tags: { type: array, items: { type: string } }
 *     responses:
 *       201:
 *         description: Post created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Not authenticated
 */
router.get('/', getAllPosts);
router.post('/', protect, postValidation, validate, createPost);

/**
 * @openapi
 * /posts/{id}:
 *   get:
 *     summary: Get a single post by id
 *     tags: [Posts]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: The requested post
 *       404:
 *         description: Post not found
 *   put:
 *     summary: Update a post (author or admin only)
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               content: { type: string }
 *               tags: { type: array, items: { type: string } }
 *               published: { type: boolean }
 *     responses:
 *       200:
 *         description: Post updated
 *       403:
 *         description: Not the owner or an admin
 *       404:
 *         description: Post not found
 *   delete:
 *     summary: Delete a post (author or admin only)
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Post deleted
 *       403:
 *         description: Not the owner or an admin
 *       404:
 *         description: Post not found
 */
router.get('/:id', getPost);
router.put('/:id', protect, postValidation, validate, updatePost);
router.delete('/:id', protect, deletePost);

/**
 * @openapi
 * /posts/{postId}/comments:
 *   get:
 *     summary: Get all comments for a post
 *     tags: [Comments]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: List of comments
 *       404:
 *         description: Post not found
 *   post:
 *     summary: Add a comment to a post
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [text]
 *             properties:
 *               text: { type: string, example: Great post, thanks for sharing! }
 *     responses:
 *       201:
 *         description: Comment created
 *       400:
 *         description: Validation error
 *       404:
 *         description: Post not found
 */
router.get('/:postId/comments', getCommentsForPost);
router.post('/:postId/comments', protect, commentValidation, validate, createComment);

module.exports = router;
