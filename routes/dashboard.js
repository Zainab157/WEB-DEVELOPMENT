const express = require('express');
const router = express.Router();
const Flight = require('../models/Flight');
const Passenger = require('../models/passenger');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// Admin Dashboard
router.get('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    // Fetch top 5 flights
    const topFlights = await Flight.find().limit(5);
    
    // Fetch top 5 passengers with populated flight data
    const topPassengers = await Passenger.find()
      .limit(5);
    
    // Render dashboard view with data
    res.render('dashboard', {
      user: req.user,
      flights: topFlights,
      passengers: topPassengers
    });
  } catch (err) {
    console.error('Error loading dashboard:', err);
    res.status(500).send('Internal Server Error');
  }
});

module.exports = router;