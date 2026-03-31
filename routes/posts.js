const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { posts } = require('../data/store');
const { authenticateToken } = require('../middleware/auth');

let postIdCounter = 1;

// Multer config for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// GET /posts - Read all posts with pagination
router.get('/', (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const start = (page - 1) * limit;
    const paginatedPosts = posts.slice(start, start + limit);

    res.json({
        page,
        limit,
        total: posts.length,
        totalPages: Math.ceil(posts.length / limit),
        posts: paginatedPosts
    });
});

// GET /posts/:id - Read a single post
router.get('/:id', (req, res) => {
    const post = posts.find(p => p.id === parseInt(req.params.id));
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    res.json(post);
});

// POST /posts - Create a post (protected)
router.post('/', authenticateToken, upload.single('image'), (req, res) => {
    const { title, content } = req.body;

    if (!title || !content) {
        return res.status(400).json({ message: 'Title and content are required.' });
    }

    const newPost = {
        id: postIdCounter++,
        title,
        content,
        image: req.file ? req.file.filename : null,
        author: req.user.username,
        createdAt: new Date().toISOString()
    };

    posts.push(newPost);
    res.status(201).json({ message: 'Post created successfully.', post: newPost });
});

// PUT /posts/:id - Update a post (protected)
router.put('/:id', authenticateToken, (req, res) => {
    const post = posts.find(p => p.id === parseInt(req.params.id));
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    if (post.author !== req.user.username) {
        return res.status(403).json({ message: 'You can only edit your own posts.' });
    }

    const { title, content } = req.body;
    if (title) post.title = title;
    if (content) post.content = content;

    res.json({ message: 'Post updated successfully.', post });
});

// DELETE /posts/:id - Delete a post (protected)
router.delete('/:id', authenticateToken, (req, res) => {
    const index = posts.findIndex(p => p.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ message: 'Post not found.' });

    const post = posts[index];
    if (post.author !== req.user.username) {
        return res.status(403).json({ message: 'You can only delete your own posts.' });
    }

    posts.splice(index, 1);
    res.json({ message: 'Post deleted successfully.' });
});

module.exports = router;
