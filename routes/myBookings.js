const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const Passenger = require('../models/passenger');
const Flight = require('../models/Flight');

router.get('/myBookings', async (req, res) => {
  try {
    const bookings = await Passenger.find();
    res.render('my-bookings', { bookings});
  } catch (err) {
    console.error('Error fetching bookings:', err);
    res.status(500).send('Server Error');
  }
});
router.post('/checkin/:id', authMiddleware, async (req, res) => {
  try {
    const passenger = await Passenger.findOne({ _id: req.params.id, user: req.user._id });

    if (!passenger) {
      return res.status(403).send('Unauthorized or booking not found.');
    }

    // Update check-in status
    passenger.checkInStatus = true;
    await passenger.save();

    res.redirect('/mybookings');
  } catch (err) {
    console.error('Check-in error:', err);
    res.status(500).send('Error during check-in.');
  }
});

// Cancel booking
router.post('/cancel/:id', authMiddleware, async (req, res) => {
  try {
    // Verify ownership
    const booking = await Passenger.findOne({ _id: req.params.id, user: req.user._id });

    if (!booking) {
      return res.status(403).send('Unauthorized or booking not found.');
    }

    await Passenger.deleteOne({ _id: booking._id });
    res.render('user-home', {
  user: req.user,
  flights,
  bookings: bookings, // instead of myBookings
});
  } catch (err) {
    console.error('Cancel error:', err);
    res.status(500).send('Something went wrong.');
  }
});

module.exports = router;