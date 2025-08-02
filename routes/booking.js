const express = require('express');
const router = express.Router();
const Passenger = require('../models/passenger'); // <-- Add this line here
const Flight = require('../models/Flight');
const { authMiddleware } = require('../middleware/auth');

// View for regular users
router.get('/user-home', authMiddleware, async (req, res) => {
  try {
    const flights = await Flight.find();
    res.render('user-home', { flights, user: req.user });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading flights.');
  }
});

// Handle Booking (existing route)
router.post('/book', async (req, res) => {
  try {
    const { flightId, userId } = req.body; // or however your form sends data

    // Create a new Passenger document
    const newPassenger = new Passenger({
      passportNo: userId, // or appropriate field
      flightId: flightId,
      // other fields if needed
    });

    await newPassenger.save();

    res.redirect('/user-home/' + userId);
  } catch (err) {
    console.error('Booking error:', err);
    res.status(500).send('Error saving booking.');
  }
});
router.post('/check-in/:passengerId', authMiddleware, async (req, res) => {
  try {
    await Passenger.findByIdAndUpdate(req.params.passengerId, { checkInStatus: true });
    res.redirect('/some-page');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error during check-in.');
  }
});
// **New route to handle POST at /user-home/:userId/book/:flightId**
router.post('/user-home/:userId/book/:flightId', authMiddleware, async (req, res) => {
  const { userId, flightId } = req.params;
  const { name, passportNo } = req.body;

  // Check for missing fields
  if (!name || !passportNo) {
    return res.status(400).send('Please provide name and passport number.');
  }

  try {
    // Check if passenger already booked
    const existing = await Passenger.findOne({ passportNo, flightId });
    if (existing) {
      return res.send('⚠️ You have already booked this flight!');
    }

    // Create new passenger
    await Passenger.create({
      name,
      passportNo,
      flightId,
      checkInStatus: false
    });

    res.redirect(`/user-home/${userId}`);
  } catch (err) {
    console.error('Booking error:', err);
    res.status(500).send(`Error processing booking: ${err.message}`);
  }
});

// View My Bookings
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const bookings = await Passenger.find({ passportNo: req.user.username }).populate('flightId');
    res.render('my-bookings', { bookings, user: req.user });
  } catch (err) {
    console.error('Error fetching bookings:', err);
    res.status(500).send('Error fetching your bookings.');
  }
});

// Cancel Booking
router.get('/cancel/:id', authMiddleware, async (req, res) => {
  try {
    await Passenger.findByIdAndDelete(req.params.id);
    res.redirect('/bookings/my');
  } catch (err) {
    console.error('Error cancelling booking:', err);
    res.status(500).send('Error cancelling booking.');
  }
});

module.exports = router;