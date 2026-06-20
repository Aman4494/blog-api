const Comment = require('../models/Comment');
const Post = require('../models/Post');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

/**
 * @route   GET /api/posts/:postId/comments
 * @desc    Get all comments for a specific post
 * @access  Public
 */
exports.getCommentsForPost = catchAsync(async (req, res, next) => {
  const post = await Post.findById(req.params.postId);
  if (!post) {
    return next(new AppError('No post found with that id', 404));
  }

  const comments = await Comment.find({ post: req.params.postId })
    .populate('author', 'name email')
    .sort('-createdAt');

  res.status(200).json({ status: 'success', count: comments.length, data: { comments } });
});

/**
 * @route   POST /api/posts/:postId/comments
 * @desc    Add a comment to a post
 * @access  Private
 */
exports.createComment = catchAsync(async (req, res, next) => {
  const post = await Post.findById(req.params.postId);
  if (!post) {
    return next(new AppError('No post found with that id', 404));
  }

  const comment = await Comment.create({
    text: req.body.text,
    post: req.params.postId,
    author: req.user._id,
  });

  res.status(201).json({ status: 'success', data: { comment } });
});

/**
 * @route   DELETE /api/comments/:id
 * @desc    Delete a comment (author or admin only)
 * @access  Private
 */
exports.deleteComment = catchAsync(async (req, res, next) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    return next(new AppError('No comment found with that id', 404));
  }

  if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You do not have permission to delete this comment', 403));
  }

  await comment.deleteOne();

  res.status(204).json({ status: 'success', data: null });
});
