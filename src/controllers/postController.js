const Post = require('../models/Post');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

/**
 * @route   GET /api/posts
 * @desc    Get all posts (supports ?page, ?limit, ?tag, ?search query params)
 * @access  Public
 */
exports.getAllPosts = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const filter = { published: true };
  if (req.query.tag) filter.tags = req.query.tag;
  if (req.query.search) filter.$text = { $search: req.query.search };

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .populate('author', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
    Post.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    count: posts.length,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    data: { posts },
  });
});

/**
 * @route   GET /api/posts/:id
 * @desc    Get a single post by id
 * @access  Public
 */
exports.getPost = catchAsync(async (req, res, next) => {
  const post = await Post.findById(req.params.id).populate('author', 'name email');

  if (!post) {
    return next(new AppError('No post found with that id', 404));
  }

  res.status(200).json({ status: 'success', data: { post } });
});

/**
 * @route   POST /api/posts
 * @desc    Create a new post
 * @access  Private
 */
exports.createPost = catchAsync(async (req, res, next) => {
  const { title, content, tags, published } = req.body;

  const post = await Post.create({
    title,
    content,
    tags,
    published,
    author: req.user._id,
  });

  res.status(201).json({ status: 'success', data: { post } });
});

/**
 * @route   PUT /api/posts/:id
 * @desc    Update a post (author or admin only)
 * @access  Private
 */
exports.updatePost = catchAsync(async (req, res, next) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    return next(new AppError('No post found with that id', 404));
  }

  // Only the original author or an admin can modify the post
  if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You do not have permission to update this post', 403));
  }

  const allowedFields = ['title', 'content', 'tags', 'published'];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) post[field] = req.body[field];
  });

  await post.save();

  res.status(200).json({ status: 'success', data: { post } });
});

/**
 * @route   DELETE /api/posts/:id
 * @desc    Delete a post (author or admin only)
 * @access  Private
 */
exports.deletePost = catchAsync(async (req, res, next) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    return next(new AppError('No post found with that id', 404));
  }

  if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You do not have permission to delete this post', 403));
  }

  await post.deleteOne();

  res.status(204).json({ status: 'success', data: null });
});
