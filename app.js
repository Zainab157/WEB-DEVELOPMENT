const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const path = require('path');
const passport = require('passport');
const session = require('express-session'); // added for passport session support
const bodyParser = require('body-parser'); // ensure body-parser is required

dotenv.config(); // Load environment variables first
const app = express(); // Initialize app before using app.use()

const bookingRoutes = require('./routes/booking');
const Passenger = require('./models/passenger');
const myBookingsRoutes = require('./routes/myBookings');

app.use(bodyParser.json());
app.use(express.static('public'));

// Set up session middleware (required for passport sessions)
app.use(session({
  secret: 'your_session_secret_here', // Replace with your own secret
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // set to true if using HTTPS
}));

require('./routes/google'); // import the above router

// Initialize passport
app.use(passport.initialize());
app.use(passport.session()); // <-- added

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '../public')));

// View engine
app.set('view engine', 'ejs');

app.get('/', (req, res) => {
  res.redirect('/auth/login');
});
app.get('/user-home', async (req, res) => {
  if (!req.user) {
    return res.redirect('/login'); // or handle unauthenticated
  }

  try {
    const myBookings = await Passenger.find({ user: req.user._id }).populate('flight');
    res.render('user-home', { myBookings });
  } catch (err) {
    console.error('Error fetching bookings:', err);
    res.status(500).send('Server Error');
  }
});
// Example route to update check-in status
app.post('/checkin/:id', async (req, res) => {
  try {
    const passengerId = req.params.id;
    await Passenger.findByIdAndUpdate(passengerId, { checkInStatus: true });
    res.redirect('/passengers');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});
// Example API route to fetch passengers
app.get('/api/passengers', async (req, res) => {
  try {
    const passengers = await Passenger.find();
    res.json(passengers);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch passengers' });
  }
});

// Import routes
app.use('/auth', require('./routes/auth'));
app.use('/user-home', require('./routes/userHome'));
app.use('/dashboard', require('./routes/dashboard'));
app.use('/stats', require('./routes/stats'));
app.use('/flights', require('./routes/flights'));
app.use('/passengers', require('./routes/passengers'));
app.use('/ai', require('./routes/ai'));
app.use('/', bookingRoutes);
app.use('/', myBookingsRoutes);
app.use('/booking', bookingRoutes);
app.use('/api', myBookingsRoutes);
app.use('/book', require('./routes/booking'));
app.use('/my-bookings', require('./routes/myBookings'));
const googleRoutes = require('./routes/google');
app.use('/', googleRoutes); // or app.use('/auth/google', googleRoutes) if preferred

// **Added Route for Displaying Bookings from Passenger collection**
// Assuming Express route
app.get('/user-home', async (req, res) => {
  console.log('Current user:', req.user);
  const myBookings = await Passenger.find({ user: req.user._id }).populate('flight');
  console.log('Fetched bookings:', myBookings);
  res.render('user-home', { myBookings });
});
module.exports = app;