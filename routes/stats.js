const express = require('express');
const router = express.Router();
const Flight = require('../models/Flight');
const Passenger = require('../models/passenger');
const { authMiddleware, adminOnly } = require('../middleware/auth');

router.get('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const totalFlights = await Flight.countDocuments();
    const delayedFlights = await Flight.countDocuments({ delayStatus: 'Delayed' });
    const onTimeFlights = await Flight.countDocuments({ delayStatus: 'On Time' });
    const totalPassengers = await Passenger.countDocuments();
    const checkedIn = await Passenger.countDocuments({ checkInStatus: true });
    const notCheckedIn = totalPassengers - checkedIn;

    const stats = {
      totalFlights,
      delayedFlights,
      onTimeFlights,
      totalPassengers,
      checkedIn,
      notCheckedIn
    };

    res.render('stats', { user: req.user, stats });
  } catch (err) {
    console.error('Error loading stats page:', err);
    res.status(500).send('Error loading statistics.');
  }
});

module.exports = router;
