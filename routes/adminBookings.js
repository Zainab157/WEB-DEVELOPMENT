const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const Passenger = require('../models/passenger');
const User = require('../models/user');
const Flight = require('../models/Flight');

router.get('/', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const bookings = await Passenger.find()
      .populate('flightId')
      .populate('userId');

    res.render('admin-bookings', {
      user: req.user,
      bookings
    });
  } catch (err) {
    console.error('Admin booking view error:', err);
    res.status(500).send('Error loading admin bookings');
  }
});

module.exports = router;
