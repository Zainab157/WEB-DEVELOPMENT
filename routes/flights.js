// routes/flights.js
const express = require('express');
const router = express.Router();
const axios = require('axios');
const Flight = require('../models/Flight');
const { authMiddleware, adminOnly } = require('../middleware/auth'); // Corrected line

// Mappings are present but not used for validation
const airlineMap = {
  'Airline1': 1,
  'Airline2': 2,
  // Add your airline mappings here
};

const cityMap = {
  'City1': 1,
  'City2': 2,
  // Add your city mappings here
};

// Show all flights
router.get('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const flights = await Flight.find();
    res.render('flights', { flights, user: req.user });
  } catch (err) {
    console.error('Error fetching flights:', err);
    res.status(500).send('Error fetching flights');
  }
});

// Add flight with AI prediction, accepting free text
router.post('/add', authMiddleware, adminOnly, async (req, res) => {
  const { flightNo, airline, date, origin, destination, scheduledTime } = req.body;

  console.log('Submitted form data:', req.body);

  // Accept user input directly, no validation
  const airlineName = airline;
  const originCity = origin;
  const destinationCity = destination;

  const scheduledHour = parseInt(scheduledTime.split(':')[0]);

  let predictedStatus = 'Unknown';

  try {
  const airlineCode = airlineMap[airline] !== undefined ? airlineMap[airline] : 0;
  const originCode = cityMap[origin] !== undefined ? cityMap[origin] : 0;
  const destinationCode = cityMap[destination] !== undefined ? cityMap[destination] : 0;

  const aiResponse = await axios.post('http://127.0.0.1:5000/predict', {
    Airline: airlineCode,
    Origin: originCode,
    Destination: destinationCode,
    ScheduledHour: scheduledHour
  });
  console.log('AI prediction response:', aiResponse.data);
  predictedStatus = aiResponse.data.delay === 'Yes' ? 'Delayed' : 'On Time';
} catch (err) {
  console.error('Error calling AI API:', err.message);
  predictedStatus = 'On Time';
}

  try {
    await Flight.create({
      flightNo,
      airline: airlineName,
      date,
      origin: originCity,
      destination: destinationCity,
      scheduledTime,
      delayStatus: predictedStatus
    });
    res.redirect('/flights');
  } catch (err) {
    console.error('Error saving flight:', err);
    res.status(500).json({ message: 'Flight creation failed.', error: err.message });
  }
});

// Delete flight by ID
router.get('/delete/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    await Flight.findByIdAndDelete(req.params.id);
    res.redirect('/flights');
  } catch (err) {
    console.error('Error deleting flight:', err);
    res.status(500).send('Error deleting flight');
  }
});

module.exports = router;