// server.js
const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Method Override Middleware
const methodOverride = require('method-override');
app.use(methodOverride('_method'));

const cors = require('cors');
const corsOptions = {
  origin: ['http://localhost:3000','https://mywebsite.com'],
  methods: 'GET, HEAD, PUT, PATCH, POST, DELETE',
  credentials: true,
  allowedHeaders: ['Content-Type','Authorization'],
};

// Setting up EJS as the templating engine
app.engine('ejs', require('ejs').__express);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware to serve static files (folder public)
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Home route
app.get('/', (req, res) => {
  res.send('Hello Express!!');
});

//GET request
app.get('/about', (req, res) => {
  res.send('About Us Page');
});

// Query Parameters
app.get('/search', (req, res) => {
  const { q, page } = req.query;
  res.send(`Search keyword: ${q || "no keyword"}, Page number: ${page || 1}`);
});
//http://localhost:3000/search?q=svofo&page=5 - Search keyword: svofo, Page number: 5
//http://localhost:3000/search? - Search keyword: no keyword, Page number: 1

// Blog routes - modular route handling (to blogRoutes.js)
const blogRoutes = require('./routes/blogRoutes');
app.use('/posts', blogRoutes);

// Setting up EJS as the templating engine
const posting = [
  { id: 1, title: 'First Post' },
  { id: 2, title: 'Second Post' }
];

// Posting Route
app.get('/posting', (req, res) => {
  res.render('index', { title: 'My Posting', posting })
});

// Dynamic route for individual posts
app.get('/posting/:id', (req, res) => {
  const post = posting.find(p => p.id == Number(req.params.id));
  if (!post) return res.status(404).send('Post not found');
  res.render('post', { post });
});

// Contact Route
const contactRoutes = require('./routes/contact/contact_routes');
app.use('/contacts', contactRoutes);

// Student Route
const studentRoutes = require('./routes/student/student_routes');
app.use('/students', studentRoutes);

// Student API Route
const apiRoutes = require('./routes/api/studentapi_routes');
app.use('/api/students', apiRoutes);

// Authentication Route
const authRoutes = require('./routes/api/authapi_routes');
app.use('/api/auth', authRoutes);

// Start the server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
