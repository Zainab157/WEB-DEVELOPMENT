const express = require('express');
const router = express.Router();
const User = require('../models/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const passport = require('passport');

// === Login form (GET) ===
router.get('/login', (req, res) => {
  res.render('login');
});

// === Login form (POST) ===
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.redirect('/auth/login');
  }

  try {
    const user = await User.findOne({ username });
    if (!user) {
      return res.redirect('/auth/login');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.redirect('/auth/login');
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 3600000,
    });

    if (user.role === 'admin') {
      res.redirect('/dashboard');
    } else {
      res.redirect(`/user-home/${user._id}`); // redirect to user's page
    }
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).send('Internal Server Error');
  }
});

// === Logout route (clears session and redirects to login) ===
router.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/auth/login');
});

// === Register (POST) ===
// GET registration page
router.get('/register', (req, res) => {
  res.render('register'); // ensure you have a 'register.ejs' view
});

// POST registration data
router.post('/register', async (req, res) => {
  const { username, password }  = req.body;

  // Assign a default role, e.g., 'user'
  const role = 'user';

  if (!username || !password) {
    // Optionally, add a flash message here
    return res.redirect('/auth/register');
  }

  try {
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      // User already exists
      // Optionally, add a flash message indicating duplicate username
      return res.redirect('/auth/register');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      username,
      password: hashedPassword,
      role, // assign default role
    });

    await newUser.save();
    res.redirect('/auth/login'); // redirect to login after registration
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).send('Internal Server Error');
  }
  });


// =========================
// Google OAuth setup
// =========================

// Initiate Google OAuth login
router.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Handle Google OAuth callback
router.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/auth/login' }),
  async (req, res) => {
    // Successful authentication, generate JWT, redirect to user page
    try {
      const user = req.user; // set by passport
      // Make sure user exists in your DB
      let existingUser = await User.findOne({ googleId: user.id });
      if (!existingUser) {
        // Create new user if doesn't exist
        existingUser = new User({
          username: user.emails[0].value,
          googleId: user.id,
          role: 'user', // default role
        });
        await existingUser.save();
      }

      // Generate JWT token
      const token = jwt.sign(
        { id: existingUser._id, role: existingUser.role },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
      );

      res.cookie('token', token, { httpOnly: true, maxAge: 3600000 });
      res.redirect(`/user-home/${existingUser._id}`);
    } catch (err) {
      console.error('Google OAuth callback error:', err);
      res.redirect('/auth/login');
    }
  }
);

module.exports = router;