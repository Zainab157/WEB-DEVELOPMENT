// routes/ai.js
const express = require('express');
const router = express.Router();
const axios = require('axios');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, (req, res) => {
  res.render('predict', { result: null, user: req.user });
});

router.post('/predict', authMiddleware, async (req, res) => {
  const { Airline, Origin, Destination, ScheduledHour } = req.body;

  // Log received data
  console.log('Received data for prediction:', {
    Airline,
    Origin,
    Destination,
    ScheduledHour
  });

  try {
    // Prepare payload with proper type casting
    const payload = {
      Airline: parseInt(Airline),
      Origin: parseInt(Origin),
      Destination: parseInt(Destination),
      ScheduledHour: parseInt(ScheduledHour)
    };

    // Log payload being sent
    console.log('Sending payload to AI API:', payload);

    const response = await axios.post('http://localhost:5000/predict', payload);

    // Log response from AI server
    console.log('AI server response:', response.data);

    res.render('predict', { result: response.data.delay, user: req.user });
  } catch (err) {
    console.error('Error connecting to AI server:', err.message);
    res.render('predict', { result: 'Error connecting to AI server', user: req.user });
  }
});

module.exports = router;