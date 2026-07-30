/**
 * Advanced Blog Posts API
 * Features: Full CRUD, validation, pagination, search/filter, sorting,
 * centralized error handling, request logging, and slug generation.
 *
 * Setup:
 *   npm init -y
 *   npm install express
 *   node server.js
 */

const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ------------------------------
// In-memory "database"
// ------------------------------
let blogPosts = [];
let nextId = 1;

// ------------------------------
// Helpers
// ------------------------------
function generateSlug(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-');
}

function findPostOr404(req, res, next) {
  const post = blogPosts.find(p => p.id === parseInt(req.params.id));
  if (!post) {
    const err = new Error(`Post with id ${req.params.id} not found`);
    err.status = 404;
    return next(err);
  }
  req.post = post;
  next();
}

// Simple request logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// ------------------------------
// Validation middleware
// ------------------------------
function validatePost(req, res, next) {
  const { title, content } = req.body;
  const errors = [];

  if (!title || typeof title !== 'string' || title.trim().length < 3) {
    errors.push('Title is required and must be at least 3 characters long');
  }
  if (!content || typeof content !== 'string' || content.trim().length < 10) {
    errors.push('Content is required and must be at least 10 characters long');
  }
  if (req.body.tags && !Array.isArray(req.body.tags)) {
    errors.push('Tags must be an array of strings');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }
  next();
}

// ------------------------------
// Routes
// ------------------------------

// CREATE - Add a new blog post
app.post('/posts', validatePost, (req, res) => {
  const { title, content, author, tags, published } = req.body;

  const newPost = {
    id: nextId++,
    title: title.trim(),
    slug: generateSlug(title),
    content: content.trim(),
    author: author?.trim() || 'Anonymous',
    tags: tags || [],
    published: published !== undefined ? Boolean(published) : true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  blogPosts.push(newPost);

  res.status(201).json({
    success: true,
    message: 'Blog post created successfully',
    data: newPost
  });
});

// READ - Get all posts with pagination, search, filter, and sorting
app.get('/posts', (req, res) => {
  let results = [...blogPosts];

  // Filter by published status
  if (req.query.published !== undefined) {
    const isPublished = req.query.published === 'true';
    results = results.filter(p => p.published === isPublished);
  }

  // Filter by author
  if (req.query.author) {
    results = results.filter(p =>
      p.author.toLowerCase().includes(req.query.author.toLowerCase())
    );
  }

  // Filter by tag
  if (req.query.tag) {
    results = results.filter(p => p.tags.includes(req.query.tag));
  }

  // Search in title/content
  if (req.query.search) {
    const term = req.query.search.toLowerCase();
    results = results.filter(
      p =>
        p.title.toLowerCase().includes(term) ||
        p.content.toLowerCase().includes(term)
    );
  }

  // Sorting (default: newest first)
  const sortBy = req.query.sortBy || 'createdAt';
  const order = req.query.order === 'asc' ? 1 : -1;
  results.sort((a, b) => {
    if (a[sortBy] < b[sortBy]) return -1 * order;
    if (a[sortBy] > b[sortBy]) return 1 * order;
    return 0;
  });

  // Pagination
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const paginated = results.slice(startIndex, endIndex);

  res.status(200).json({
    success: true,
    count: paginated.length,
    total: results.length,
    page,
    totalPages: Math.ceil(results.length / limit),
    data: paginated
  });
});

// READ - Get a single post by ID
app.get('/posts/:id', findPostOr404, (req, res) => {
  res.status(200).json({ success: true, data: req.post });
});

// UPDATE - Full update (PUT)
app.put('/posts/:id', findPostOr404, validatePost, (req, res) => {
  const { title, content, author, tags, published } = req.body;

  req.post.title = title.trim();
  req.post.slug = generateSlug(title);
  req.post.content = content.trim();
  req.post.author = author?.trim() || req.post.author;
  req.post.tags = tags || req.post.tags;
  if (published !== undefined) req.post.published = Boolean(published);
  req.post.updatedAt = new Date().toISOString();

  res.status(200).json({
    success: true,
    message: 'Blog post updated successfully',
    data: req.post
  });
});

// UPDATE - Partial update (PATCH)
app.patch('/posts/:id', findPostOr404, (req, res) => {
  const allowedFields = ['title', 'content', 'author', 'tags', 'published'];
  const updates = Object.keys(req.body).filter(key => allowedFields.includes(key));

  if (updates.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'No valid fields provided to update'
    });
  }

  updates.forEach(field => {
    req.post[field] = req.body[field];
  });

  if (req.body.title) {
    req.post.slug = generateSlug(req.body.title);
  }

  req.post.updatedAt = new Date().toISOString();

  res.status(200).json({
    success: true,
    message: 'Blog post patched successfully',
    data: req.post
  });
});

// DELETE - Remove a post
app.delete('/posts/:id', findPostOr404, (req, res) => {
  blogPosts = blogPosts.filter(p => p.id !== req.post.id);
  res.status(200).json({
    success: true,
    message: `Post with id ${req.post.id} deleted successfully`
  });
});

// ------------------------------
// 404 handler for unknown routes
// ------------------------------
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// ------------------------------
// Centralized error handler
// ------------------------------
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Blog API running on http://localhost:${PORT}`);
});

module.exports = app;
