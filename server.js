// server.js
// GlobeTrek Adventures — main application entry point.

const path = require('path');
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');

const db = require('./db/database');
const { exposeLocals } = require('./middleware/auth');

const authRoutes = require('./routes/auth');
const packageRoutes = require('./routes/packages');
const customerRoutes = require('./routes/customer');
const staffRoutes = require('./routes/staff');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

// --- View engine ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// --- Core middleware ---
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'globetrek-dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 4 }, // 4 hours
}));
app.use(flash());
app.use(exposeLocals);

// --- Home page ---
app.get('/', (req, res) => {
  const featured = db.prepare('SELECT * FROM packages WHERE is_active = 1 ORDER BY created_at DESC LIMIT 3').all();
  res.render('index', { title: 'GlobeTrek Adventures', featured });
});

// --- Route groups ---
app.use('/', authRoutes);
app.use('/', packageRoutes);
app.use('/', customerRoutes);
app.use('/', staffRoutes);
app.use('/', adminRoutes);

// --- 404 handler ---
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page not found',
    code: 404,
    message: "The page you're looking for doesn't exist.",
  });
});

// --- Centralized error handler ---
// Any error passed via next(err), or thrown inside an asyncHandler-wrapped
// route, ends up here instead of crashing the server or leaking a stack
// trace to the visitor.
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).render('error', {
    title: 'Something went wrong',
    code: 500,
    message: 'An unexpected error occurred. Please try again in a moment.',
  });
});

app.listen(PORT, () => {
  console.log(`GlobeTrek Adventures running at http://localhost:${PORT}`);
});
