const express = require('express');
const path = require('path');
const { posts } = require('./data/store');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// EJS template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes
app.use('/auth', require('./routes/auth'));
app.use('/posts', require('./routes/posts'));

// Home page - renders EJS view with paginated posts
app.get('/', (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const start = (page - 1) * limit;
    const paginatedPosts = posts.slice(start, start + limit);

    res.render('index', {
        posts: paginatedPosts,
        page,
        limit,
        total: posts.length,
        totalPages: Math.ceil(posts.length / limit) || 1
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
