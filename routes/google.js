const express = require('express');
const router = express.Router();
const passport = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const jwt = require('jsonwebtoken');
const User = require('../models/user');

const CLIENT_ID = '5792257595-r5ri8mcfhkkvhohup53aoej34o1md1kt.apps.googleusercontent.com';
const CLIENT_SECRET = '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';
const CALLBACK_URL = 'http://localhost:8080/auth/google/callback';

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_here';

// Configure passport to use Google Strategy
passport.use(new GoogleStrategy({
  clientID: CLIENT_ID,
  clientSecret: CLIENT_SECRET,
  callbackURL: CALLBACK_URL,
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // Find user by googleId
    let user = await User.findOne({ googleId: profile.id });
    if (!user) {
      // Create new user if not found
      user = new User({
        googleId: profile.id,
        email: profile.emails[0].value,
        username: profile.displayName,
        photoUrl: profile.photos[0].value,
        password: 'google-auth', // dummy password
      });
      await user.save();
    }
    return done(null, user);
  } catch (err) {
    return done(err, null);
  }
}));

// Serialize user to session
passport.serializeUser((user, done) => {
  done(null, user._id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// Initialize passport middleware (if not already in app.js)
router.use(passport.initialize());

// --- Start Google OAuth login ---
router.get('/auth/google', passport.authenticate('google', {
  scope: ['profile', 'email']
}));

// --- Handle OAuth callback ---
router.get('/auth/google/callback', passport.authenticate('google', { failureRedirect: '/auth/login' }), async (req, res) => {
  try {
    const user = req.user; // set by passport

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Clear existing token cookie
    res.clearCookie('token');

    // Set new token cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: false,
      maxAge: 3600000,
    });

    // Redirect to user home page
    res.redirect(`/user-home/${user._id}`);
  } catch (err) {
    console.error('Error during Google OAuth callback:', err);
    res.redirect('/auth/login?error=google-auth-failed');
  }
});

module.exports = router;