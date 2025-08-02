const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },

  password: { type: String, required: true },

  role: { type: String, enum: ['admin', 'user'], default: 'user' },

  // Fields for Google authentication
  googleId: { type: String, unique: true, sparse: true }, // Optional, unique if present
  email: { type: String, unique: true, sparse: true }, // Optional, unique if present
  photoUrl: { type: String } // Optional, for storing profile picture URL
});

module.exports = mongoose.model('User', userSchema);