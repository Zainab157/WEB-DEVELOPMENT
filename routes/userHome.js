const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const Flight = require('../models/Flight');
const Passenger = require('../models/passenger'); // Make sure your schema has 'user' and 'flight' references

// GET: User's Personal Page
router.get('/:userId', authMiddleware, async (req, res) => {
  try {
    // Check if logged-in user matches requested userId
    if (req.user._id.toString() !== req.params.userId) {
      return res.status(403).send('Access denied');
    }
    const flights = await Flight.find().sort({ date: 1 });
    const myBookings = await Passenger.find({ user: req.user._id }).populate('flight');

    res.render('user-home', {
      user: req.user,
      flights,
      myBookings
    });
  } catch (err) {
    console.error('Error loading user dashboard:', err);
    res.status(500).send('Server error');
  }
});

// POST: Book a Flight
router.post('/book/:flightId', authMiddleware, async (req, res) => {
  try {
    const { passportNo } = req.body;

    const newBooking = new Passenger({
      name: req.user.username,
      passportNo,
      user: req.user._id,
      flight: req.params.flightId
    });

    await newBooking.save();
    res.redirect(`/user-home/${req.user._id}`);
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).send('Booking failed');
  }
});

// POST: Cancel a Booking
router.post('/cancel/:bookingId', authMiddleware, async (req, res) => {
  try {
    // Ensure users can only cancel their own bookings
    await Passenger.findOneAndDelete({
      _id: req.params.bookingId,
      user: req.user._id
    });
    res.redirect(`/user-home/${req.user._id}`);
  } catch (error) {
    console.error('Cancel error:', error);
    res.status(500).send('Cancel failed');
  }
});

module.exports = router;