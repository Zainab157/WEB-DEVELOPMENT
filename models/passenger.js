const mongoose = require('mongoose');

const passengerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  flight: { type: mongoose.Schema.Types.ObjectId, ref: 'Flight' }, // must be 'flight'
  name: String,
  passportNo: String,
  checkInStatus: { type: Boolean, default: false }
});

module.exports = mongoose.model('Passenger', passengerSchema);
