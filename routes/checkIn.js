const express = require('express');
const Passenger = require('../models/passenger'); // Adjust the path if your Passenger model is located elsewhere

const router = express.Router();

router.post('/checkin/:id', async (req, res) => {
  const passengerId = req.params.id;
  try {
    await Passenger.findByIdAndUpdate(passengerId, { checkInStatus: true });
    res.redirect('/user-home');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;