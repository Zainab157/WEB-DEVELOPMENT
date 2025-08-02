const mongoose = require('mongoose');
const flightSchema = new mongoose.Schema({
  flightNo: String,
  airline: String,
  date: Date,
  origin: String,
  destination: String,
  scheduledTime: String,
  delayStatus: String
});
module.exports = mongoose.model('Flight', flightSchema);