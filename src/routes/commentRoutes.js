const express = require('express');
const { deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

/**
 * @openapi
 * /comments/{id}:
 *   delete:
 *     summary: Delete a comment (author or admin only)
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Comment deleted
 *       403:
 *         description: Not the owner or an admin
 *       404:
 *         description: Comment not found
 */
router.delete('/:id', protect, deleteComment);

module.exports = router;
