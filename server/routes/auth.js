const express = require('express');
const passport = require('passport');
const bcrypt = require('bcrypt');
const pool = require('../db');
const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();

// POST /signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const newUser = await pool.query(
      'INSERT INTO users (name, email, password, is_google_user) VALUES ($1, $2, $3, $4) RETURNING id, name, email, is_google_user',
      [name, email, hashedPassword, false]
    );

    res.status(201).json({
      message: 'User created successfully',
      user: newUser.rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /login
router.post('/login', passport.authenticate('local'), (req, res) => {
  res.json({
    message: 'Login successful',
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      is_google_user: req.user.is_google_user
    }
  });
});

// GET /logout
router.get('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ message: 'Error logging out' });
    }
    res.json({ message: 'Logout successful' });
  });
});

// GET /auth/google
router.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// GET /auth/google/callback
router.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/login' }),
  (req, res) => {
    res.redirect('http://localhost:5173/home');
  }
);

// GET /user (protected route example)
router.get('/user', isAuthenticated, (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      is_google_user: req.user.is_google_user
    }
  });
});

module.exports = router; 