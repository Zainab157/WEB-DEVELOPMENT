const express = require('express');
const router = express.Router();
const Passenger = require('../models/passenger');
const Flight = require('../models/Flight');
const { authMiddleware } = require('../middleware/auth');

// Get all passengers
router.get('/', authMiddleware, async (req, res) => {
  const passengers = await Passenger.find().populate('flight');
  const flights = await Flight.find();
  res.render('passengers', { passengers, flights, user: req.user });
}); 

// Add a new passenger
router.post('/add', authMiddleware, async (req, res) => {
  const { name, passportNo, flightId, checkInStatus } = req.body;
  await Passenger.create({ name, passportNo, flightId, checkInStatus: !!checkInStatus });
  res.redirect('/passengers');
});

// Update passenger info
router.post('/update/:id', authMiddleware, async (req, res) => {
  const { name, passportNo, flightId, checkInStatus } = req.body;
  await Passenger.findByIdAndUpdate(req.params.id, {
    name, passportNo, flightId, checkInStatus: !!checkInStatus
  });
  res.redirect('/passengers');
});
// Add this route at the end of your passengers.js file, before `module.exports`
router.post('/checkin/:id', authMiddleware, async (req, res) => {
  const passengerId = req.params.id;
  try {
    await Passenger.findByIdAndUpdate(passengerId, { checkInStatus: true });
    res.redirect('/passengers'); // redirect back to passengers list
  } catch (err) {
    console.error(err);
    res.redirect('/passengers?error=Failed to check in passenger.');
  }
});
// Delete passenger - changed to handle POST request
router.get('/passengers', authMiddleware, async (req, res) => {
  const error = req.query.error;
  const passengers = await Passenger.find().populate('flight');
  res.render('passengers', { passengers, error });
});

// your delete route
router.post('/delete/:id', authMiddleware, async (req, res) => {
  try {
    await Passenger.findByIdAndDelete(req.params.id);
    res.redirect('/passengers');
  } catch (err) {
    console.error(err);
    res.redirect('/passengers?error=Failed to delete passenger.');
  }
});

module.exports = router;